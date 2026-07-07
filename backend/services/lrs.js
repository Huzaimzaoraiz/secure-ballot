const { ec: EC } = require("elliptic");
const SHA256 = require("crypto-js/sha256");
const Hex = require("crypto-js/enc-hex");
const BN = require("bn.js");

const ec = new EC("secp256k1");
const G = ec.g;
const order = ec.curve.n;

function h(...items) {
  return new BN(SHA256(items.join("")).toString(Hex), 16).umod(order);
}

function check(message, ring, sig) {
  const { y0, c, s } = sig;

  if (!Array.isArray(ring) || !Array.isArray(c) || !Array.isArray(s)) {
    throw new Error("bad signature");
  }

  if (ring.length < 2 || ring.length !== c.length || c.length !== s.length) {
    throw new Error("bad ring size");
  }

  const points = ring.map((pub, i) => {
    const P = ec.keyFromPublic(pub, "hex").getPublic();
    return G.mul(new BN(s[i])).add(P.mul(new BN(c[i]))).encode("hex");
  });

  const total = h(ring.join("") + y0 + message + points.join(""));
  const sum = c.reduce((acc, x) => acc.add(new BN(x)).umod(order), new BN(0));

  return total.eq(sum);
}

module.exports = { check };
