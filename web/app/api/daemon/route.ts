import { NextRequest, NextResponse } from 'next/server';
import { ethers } from 'ethers';
import { DAO_ABI } from '@/lib/contracts';

let isRunning = false;

export async function POST(request: NextRequest) {
  if (isRunning) {
    return NextResponse.json({ message: 'Daemon already running' });
  }
  isRunning = true;
  try {
    // Validate environment variables
    if (!process.env.RPC_URL || !process.env.RELAYER_PRIVATE_KEY || !process.env.NEXT_PUBLIC_DAO_CONTRACT_ADDRESS) {
      throw new Error('Missing required environment variables');
    }
    
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const relayer = new ethers.Wallet(process.env.RELAYER_PRIVATE_KEY!, provider);
    const dao = new ethers.Contract(process.env.NEXT_PUBLIC_DAO_CONTRACT_ADDRESS!, DAO_ABI, relayer);
    const proposalCount = await dao.proposalCount();
    const executed: number[] = [];
    for (let i = 0; i < proposalCount; i++) {
      try {
        const canExecute = await dao.canExecute(i);
        if (canExecute) {
          console.log(`Executing proposal ${i}...`);
          const tx = await dao.executeProposal(i);
          await tx.wait();
          executed.push(i);
          console.log(`Proposal ${i} executed successfully`);
        }
      } catch (error: any) {
        console.error(`Failed to execute proposal ${i}:`, error.message);
      }
    }
    isRunning = false;
    return NextResponse.json({
      success: true,
      totalProposals: Number(proposalCount),
      executed,
    });
  } catch (error: any) {
    isRunning = false;
    console.error('Daemon error:', error);
    return NextResponse.json({ error: error.message || 'Daemon failed' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ isRunning });
}
