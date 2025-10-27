"use client";
import { useState, useEffect } from "react";
import { ethers } from "ethers";

console.log("Loaded presale address:", process.env.NEXT_PUBLIC_PRESALE_ADDRESS);
const tokenAddress = process.env.NEXT_PUBLIC_TOKEN_ADDRESS;
const presaleAddress = process.env.NEXT_PUBLIC_PRESALE_ADDRESS;

export default function Home() {
  const [account, setAccount] = useState(null);
  const [ethAmount, setEthAmount] = useState("");
  const [dexAmount, setDexAmount] = useState("");
  const [status, setStatus] = useState("");

  const RATE = 12000000; // 1 ETH = 12,000,000 DEX

  useEffect(() => {
    if (ethAmount) {
      setDexAmount((Number(ethAmount) * RATE).toLocaleString());
    } else {
      setDexAmount("");
    }
  }, [ethAmount]);

  async function connectWallet() {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        setAccount(accounts[0]);
      } catch (error) {
        console.error(error);
      }
    } else {
      alert("Please install MetaMask!");
    }
  }

  async function buyTokens() {
    if (!window.ethereum) return alert("Please install MetaMask first!");
    if (!ethAmount || isNaN(ethAmount)) return alert("Enter a valid ETH amount");

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({
        to: presaleAddress,
        value: ethers.parseEther(ethAmount),
      });
      setStatus("⏳ Waiting for confirmation...");
      await tx.wait();
      setStatus("✅ Purchase successful!");
    } catch (err) {
      console.error(err);
      setStatus("❌ Transaction failed!");
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-950 text-white p-6">
      <h1 className="text-4xl font-bold mb-6 text-yellow-400">DEXTER Presale</h1>

      {account ? (
        <p className="mb-4">
          Connected: {account.slice(0, 6)}...{account.slice(-4)}
        </p>
      ) : (
        <button
          onClick={connectWallet}
          className="bg-yellow-500 px-4 py-2 rounded-lg font-semibold mb-4 hover:bg-yellow-400"
        >
          Connect Wallet
        </button>
      )}

      <div className="bg-gray-800 p-6 rounded-2xl shadow-xl w-80 text-center">
        <h2 className="text-xl font-semibold mb-2">1 ETH = 12,000,000 DEX</h2>

        <input
          type="number"
          placeholder="Enter ETH"
          value={ethAmount}
          onChange={(e) => setEthAmount(e.target.value)}
          className="w-full p-2 rounded mb-3 text-black"
        />

        {dexAmount && (
          <p className="mb-3 text-gray-300">You will get: {dexAmount} DEX</p>
        )}

        <button
          onClick={buyTokens}
          className="bg-yellow-500 px-4 py-2 rounded-lg font-bold hover:bg-yellow-400"
        >
          Buy DEXTER
        </button>

        {status && <p className="mt-3">{status}</p>}
      </div>
    </main>
  );
}

