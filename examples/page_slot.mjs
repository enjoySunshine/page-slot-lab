import { Parser } from "../dist/index.js";

function events(data, step) {
  const ev = [];
  let buf = "";
  function flush() {
    if (buf.length) {
      ev.push("T:" + JSON.stringify(buf));
      buf = "";
    }
  }
  const handler = {
    onparserinit() {},
    onreset() {},
    onend() {},
    onerror() {
      flush();
      ev.push("E");
    },
    onclosetag(name, implied) {
      flush();
      ev.push("C:" + name + (implied ? "*" : ""));
    },
    onopentagname(name) {
      flush();
      ev.push("O:" + name);
    },
    onattribute(name, value) {
      ev.push("A:" + name + "=" + JSON.stringify(value));
    },
    onopentag() {},
    ontext(text) {
      buf += text;
    },
    oncomment() {},
    oncdatastart() {},
    oncdataend() {},
    oncommentend() {},
    onprocessinginstruction() {},
  };
  const parser = new Parser(handler, { decodeEntities: true });
  if (!step) parser.end(data);
  else {
    for (let i = 0; i < data.length; i += step) parser.write(data.slice(i, i + step));
    parser.end();
  }
  flush();
  return ev.join(" ");
}

const samples = [
  ["slot", "<slot>a&amp;b<c</slot>"],
  ["slotnum", "<slot>&#60;x</slot>"],
  ["script", "<script>a&amp;b&#60;</script>"],
  ["style", "<style>a&amp;b</style>"],
  ["select", "<select><option>a&amp;b</option></select>"],
  ["fake", "<slot>keep </slo> inside</slot>"],
  ["title", "<title>a<b</title>"],
  ["after", "<slot>a&amp;b<c</slot><script>a&amp;b</script>"],
];

for (const [name, data] of samples) {
  const whole = events(data, 0);
  const cut = events(data, 2);
  const wide = events(data, 4);
  console.log(name, "whole", whole);
  console.log(name, "cut", cut === whole ? 1 : 0);
  console.log(name, "wide", wide === whole ? 1 : 0);
}
