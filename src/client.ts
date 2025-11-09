// fetch request to GET / and print the response text
// (async () => {
// const response = await fetch("http://localhost:3000/");
// const text = await response.text();
// console.log(text);
// })();

import {EventSource} from "eventsource";

const eventSource = new EventSource("http://localhost:3000/sse");

eventSource.addEventListener("open", () => {
	console.log("Connection to server opened.");
});

eventSource.addEventListener("message", (event) => {
	const contents = JSON.parse(event.data);
	console.log("New message from server:", contents);
});

eventSource.addEventListener("error", (event) => {
	console.error("Error occurred:", event);
});

setTimeout(() => {
	eventSource.close();
	console.log("Closing connection to server.");
}, 3000);
