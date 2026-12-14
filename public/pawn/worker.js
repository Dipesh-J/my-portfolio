// The standalone portfolio embeds the very same script and weights in a blob.
if (!self.PawnModel) importScripts("./inference.js");

async function loadModel() {
  if (self.__pawnWeights) {
    const bytes = Uint8Array.from(atob(self.__pawnWeights), c => c.charCodeAt(0));
    self.__pawnWeights = null;
    return new self.PawnModel(bytes.buffer);
  }
  const response = await fetch("./model.safetensors");
  if (!response.ok) throw new Error("Pawn weights unavailable");
  return new self.PawnModel(await response.arrayBuffer());
}

const model = loadModel();
self.onmessage = async ({ data: { id, fens, legal, repetitions } }) => {
  try {
    const move = (await model).score(fens, legal, repetitions);
    self.postMessage({ id, move });
  } catch {
    self.postMessage({ id, error: true });
  }
};
