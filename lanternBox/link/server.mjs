import { randomBytes, randomInt } from 'node:crypto';
import { WebSocket, WebSocketServer } from 'ws';

const SECOND = 1000;
const TICK_HZ = 30;
const SNAPSHOT_EVERY = 2;
const MAX_ROOMS = 8;
const MAX_SOCKETS = MAX_ROOMS * 3;
const MAX_PACKET = 2048;
const MAX_BUFFER = 256 * 1024;
const MAX_MESSAGES = 120;
const JOIN_MS = 5 * SECOND;
const RESUME_MS = 30 * SECOND;
const WAIT_MS = 10 * 60 * SECOND;
const PING_MS = 5 * SECOND;
const TOKEN_BYTES = 24;
const CODE_MIN = 100000;
const CODE_MAX = 1000000;
const FAILURE = 4000;
const LEAVE = 1000;
const TOO_LARGE = 1009;
const FORBIDDEN = 403;
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

class JoinError extends Error {}

function local({ req, origin, secure }) {
  const { host } = req.headers;
  if (!LOOPBACK.has(req.socket.remoteAddress)) return false;
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return false;
  return !origin || origin === `${secure ? 'https' : 'http'}://${host}`;
}

function createRoom({ rooms, simulator }) {
  if (rooms.size >= MAX_ROOMS) throw new JoinError('房间数量已达上限，请稍后再试');
  let code;
  do { code = String(randomInt(CODE_MIN, CODE_MAX)); } while (rooms.has(code));
  const room = { code, world: simulator.create(), seats: [], created: Date.now(), frame: 0 };
  rooms.set(code, room);
  return room;
}

function status(room) {
  if (room.seats.some(seat => !seat.socket)) return 'reconnecting';
  return room.seats.length === 1 ? 'waiting' : 'playing';
}

function broadcast(room) {
  const message = JSON.stringify({ status: status(room), world: room.world });
  for (const { socket } of room.seats) {
    if (socket?.readyState !== WebSocket.OPEN) continue;
    if (socket.bufferedAmount > MAX_BUFFER) socket.terminate();
    else socket.send(message);
  }
}

function finish({ rooms }, room, error) {
  if (rooms.get(room.code) !== room) return;
  rooms.delete(room.code);
  for (const seat of room.seats) {
    seat.socket?.close(error ? FAILURE : LEAVE, error);
    seat.socket = null;
  }
}

function reserve(room, token) {
  if (token !== undefined) {
    const seat = room.seats.find(entry => entry.token === token);
    if (!seat || seat.socket) throw new JoinError('原席位不可用');
    return seat;
  }
  if (room.seats.length === 2) throw new JoinError('房间已满');
  if (status(room) === 'reconnecting') throw new JoinError('房主正在重连');
  const seat = { id: room.seats.length, token: randomBytes(TOKEN_BYTES).toString('hex') };
  room.seats.push(seat);
  return seat;
}

function enter(ctx, socket, { code, token }) {
  const creating = code === '' && token === undefined;
  const room = creating ? createRoom(ctx) : ctx.rooms.get(code);
  if (!room) throw new JoinError('房间不存在或已失效');
  const seat = reserve(room, token);
  seat.socket = socket;
  socket.send(JSON.stringify({ code: room.code, seat: seat.id, token: seat.token }));
  broadcast(room);
  return { room, seat };
}

function disconnect(ctx, session, code) {
  if (!session?.seat.socket) return;
  const { room, seat } = session;
  if (code === LEAVE) return finish(ctx, room);
  if (code === TOO_LARGE) return finish(ctx, room, '指令过大');
  seat.socket = null;
  seat.dropped = Date.now();
  ctx.simulator.suspend?.(room.world);
  broadcast(room);
}

function input(ctx, { room, seat }, { command }) {
  if (typeof command?.type !== 'string') throw Error('指令格式错误');
  if (status(room) === 'playing') ctx.simulator.input(room.world, seat.id, command);
}

function rateLimit() {
  let start = Date.now(), count = 0;
  return () => {
    if (Date.now() - start >= SECOND) {
      start = Date.now();
      count = 0;
    }
    return ++count <= MAX_MESSAGES;
  };
}

function bind(ctx, socket) {
  const allowed = rateLimit();
  const deadline = setTimeout(() => socket.terminate(), JOIN_MS);
  let session;
  socket.alive = true;
  socket.on('pong', () => { socket.alive = true; });
  socket.on('error', error => {
    if (error.code === 'WS_ERR_UNSUPPORTED_MESSAGE_LENGTH' && session) {
      finish(ctx, session.room, '指令过大');
    }
  });
  socket.on('close', code => {
    clearTimeout(deadline);
    disconnect(ctx, session, code);
  });
  function reject(reason) {
    if (session) finish(ctx, session.room, reason);
    else socket.close(FAILURE, reason);
  }
  socket.on('message', (data, binary) => {
    if (socket.readyState !== WebSocket.OPEN) return;
    if (!allowed()) return reject('操作过于频繁');
    if (binary) return reject('仅支持文本指令');
    try {
      const packet = JSON.parse(data);
      if (session) return input(ctx, session, packet);
      session = enter(ctx, socket, packet);
      clearTimeout(deadline);
    } catch (error) {
      reject(error instanceof JoinError ? error.message : '无效指令');
    }
  });
}

function advance(ctx, room, now) {
  if (room.seats.some(seat => !seat.socket && now - seat.dropped >= RESUME_MS)) {
    return finish(ctx, room, '同行者重连超时');
  }
  if (room.seats.length === 1 && now - room.created >= WAIT_MS) {
    return finish(ctx, room, '等待同行者超时');
  }
  if (status(room) !== 'playing') return;
  try {
    ctx.simulator.tick(room.world, 1 / TICK_HZ);
    if (++room.frame % SNAPSHOT_EVERY === 0) broadcast(room);
  } catch {
    finish(ctx, room, '游戏模拟中断');
  }
}

function heartbeat(clients) {
  for (const socket of clients) {
    if (!socket.alive) socket.terminate();
    else {
      socket.alive = false;
      socket.ping();
    }
  }
}

export function attachRooms(httpServer, simulator) {
  const ctx = { rooms: new Map(), simulator };
  const sockets = new WebSocketServer({
    server: httpServer, path: '/coop', perMessageDeflate: false, maxPayload: MAX_PACKET,
    verifyClient: (info, done) => done(local(info) && sockets.clients.size < MAX_SOCKETS, FORBIDDEN),
  });
  sockets.on('connection', socket => bind(ctx, socket));
  const pulse = setInterval(() => heartbeat(sockets.clients), PING_MS);
  const loop = setInterval(() => {
    const now = Date.now();
    for (const room of ctx.rooms.values()) advance(ctx, room, now);
  }, SECOND / TICK_HZ);

  return function dispose() {
    clearInterval(loop);
    clearInterval(pulse);
    ctx.rooms.clear();
    for (const socket of sockets.clients) socket.terminate();
    sockets.close();
  };
}
