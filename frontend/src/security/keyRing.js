import { ec as EC } from "elliptic";
import { openDB } from "idb";

const DB_NAME = "secureVote";
const STORE_NAME = "keys";
const LOCAL_KEY = "ballotPrivateKey";
const ec = new EC("secp256k1");

async function vault() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    },
  });
}

export async function saveSecretKey(privateKey) {
  const db = await vault();
  await db.put(STORE_NAME, privateKey, LOCAL_KEY);
}

export async function readSecretKey() {
  const db = await vault();
  return db.get(STORE_NAME, LOCAL_KEY);
}

export async function clearSecretKey() {
  const db = await vault();
  await db.delete(STORE_NAME, LOCAL_KEY);
  localStorage.removeItem("electorEmail");
  localStorage.removeItem("electorName");
  localStorage.removeItem("electorPublicKey");
  localStorage.removeItem("keyCreatedAt");
}

export function createVotingKeys() {
  const key = ec.genKeyPair();

  return {
    privateKey: key.getPrivate("hex"),
    publicKey: key.getPublic().encode("hex"),
  };
}

export function publicKeyFromPrivate(privateKey) {
  return ec.keyFromPrivate(privateKey, "hex").getPublic().encode("hex");
}
