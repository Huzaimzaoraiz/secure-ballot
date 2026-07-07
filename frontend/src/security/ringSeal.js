import { ec as EC } from "elliptic";
import SHA256 from "crypto-js/sha256";
import Hex from "crypto-js/enc-hex";
import BN from "bn.js";

const ec = new EC("secp256k1");
const G = ec.g;
const curveOrderBN = ec.curve.n;
const curveOrder = BigInt(curveOrderBN.toString(10));

function hashToBigInt(...parts) {
  const hash = SHA256(parts.join("")).toString(Hex);
  return BigInt(`0x${hash}`);
}

function randomScalar() {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return BigInt(`0x${hex}`) % curveOrder;
}

export function sealBallot(message, ring, privateKeyHex) {
  const keyPair = ec.keyFromPrivate(privateKeyHex, "hex");
  const publicKeyHex = keyPair.getPublic().encode("hex");
  const signerIndex = ring.indexOf(publicKeyHex);

  if (ring.length < 2) {
    throw new Error("The ring needs at least two electors");
  }

  if (signerIndex === -1) {
    throw new Error("Your voting key is not part of this anonymity set");
  }

  const linkScalar = hashToBigInt(privateKeyHex);
  const linkTag = G.mul(new BN(linkScalar.toString())).encode("hex");
  const responses = new Array(ring.length);
  const challenges = new Array(ring.length);
  let challengeSum = 0n;

  for (let index = 0; index < ring.length; index += 1) {
    if (index === signerIndex) continue;

    responses[index] = randomScalar();
    challenges[index] = randomScalar();
    challengeSum = (challengeSum + challenges[index]) % curveOrder;
  }

  const nonce = randomScalar();
  const signerCommitment = G.mul(new BN(nonce.toString())).encode("hex");

  const commitmentText = ring
    .map((publicKey, index) => {
      if (index === signerIndex) return signerCommitment;

      const point = ec.keyFromPublic(publicKey, "hex").getPublic();
      const responseBN = new BN(responses[index].toString());
      const challengeBN = new BN(challenges[index].toString());
      return G.mul(responseBN).add(point.mul(challengeBN)).encode("hex");
    })
    .join("");

  const challengeTotal = hashToBigInt(ring.join("") + linkTag + message + commitmentText) % curveOrder;
  challenges[signerIndex] = (challengeTotal - challengeSum + curveOrder) % curveOrder;

  const privateScalar = BigInt(keyPair.getPrivate().toString(10));
  let realResponse = (nonce - challenges[signerIndex] * privateScalar) % curveOrder;

  if (realResponse < 0n) {
    realResponse += curveOrder;
  }

  responses[signerIndex] = realResponse;

  return {
    y0: linkTag,
    c: challenges.map((challenge) => challenge.toString()),
    s: responses.map((response) => response.toString()),
  };
}
