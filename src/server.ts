import {Readable} from "node:stream";
import Koa, {type Context} from "koa";
import Router from "@koa/router";
import {Connection, createSession} from "better-sse";

const app = new Koa();
const router = new Router();

router.get("/", async (ctx) => {
	console.log(ctx.get("host"));
	console.log(new URL(ctx.request.url));
	ctx.body = "Hello, Koa with SSE!";
});

class KoaConnection extends Connection {
	private controller: AbortController;

	url: URL;
	request: Request;
	response: Response;

	readable: Readable;

	constructor(private ctx: Context) {
		super();

		this.url = new URL(
			ctx.request.url,
			`http://${ctx.get("host") || "localhost"}`
		);

		this.controller = new AbortController();

		this.request = new Request(this.url, {
			method: ctx.request.method ?? Connection.constants.REQUEST_METHOD,
			signal: this.controller.signal,
		});

		Connection.applyHeaders(ctx.headers, this.request.headers);

		const status = Connection.constants.RESPONSE_CODE;
		const headers = Connection.constants.RESPONSE_HEADERS;

		this.response = new Response(null, {
			status,
			headers,
		});

		ctx.status = status;
		ctx.set(headers);

		this.readable = new Readable();

		this.readable.once("close", this.onClose);
		this.readable.once("error", this.onClose);
	}

	private onClose = () => {
		this.controller.abort();
	};

	sendHead = () => {
		this.ctx.body = this.readable;
	};

	sendChunk = (chunk: string) => {
		this.readable.push(chunk);
	};

	cleanup = () => {
		this.readable.removeListener("close", this.onClose);
		this.readable.removeListener("error", this.onClose);
	};
}

router.get("/sse", async (ctx) => {
	const connection = new KoaConnection(ctx);

	const session = await createSession(connection);

	session.push("Hello world!");
});

app.use(router.routes()).use(router.allowedMethods());

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
	console.log(`Server is running on http://localhost:${PORT}`);
});
