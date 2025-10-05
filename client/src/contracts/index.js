import { ethers } from "ethers";
import CardNft from "../abis/cardNft.json";
import battleArena from "../abis/battleArena.json";

const cardNFTAddress = "0x78FD83768c7492aE537924c9658BE3D29D8ffFc1"; // deployed address
const battleArenaAddress = "0xB25f1f0B4653b4e104f7Fbd64Ff183e23CdBa582";

export const getContracts = () => {
  if (!window.ethereum) throw new Error("No wallet found");
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  const signer = provider.getSigner();

  const CardNft = new ethers.Contract(cardNFTAddress, CardNft.abi, signer);
  const battleArena = new ethers.Contract(
    battleArenaAddress,
    BattleArena.abi,
    signer
  );

  return { CardNft, battleArena };
};
