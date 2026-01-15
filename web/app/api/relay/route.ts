import { NextRequest, NextResponse } from 'next/server';
import { ethers } from 'ethers';
import { FORWARDER_ABI } from '@/lib/contracts';

export async function POST(request: NextRequest) {
  try {
    // Validate environment variables
    if (!process.env.RPC_URL || !process.env.RELAYER_PRIVATE_KEY || !process.env.NEXT_PUBLIC_FORWARDER_CONTRACT_ADDRESS) {
      console.error('Missing environment variables');
      throw new Error('Missing required environment variables');
    }
    
    const { signature, request: forwardRequest } = await request.json();
    console.log('Received relay request from:', forwardRequest.from);
    
    // Convert string values back to BigInt for contract interaction
    const parsedRequest = {
      from: forwardRequest.from,
      to: forwardRequest.to,
      value: BigInt(forwardRequest.value),
      gas: BigInt(forwardRequest.gas),
      nonce: BigInt(forwardRequest.nonce),
      deadline: forwardRequest.deadline,
      data: forwardRequest.data,
    };
    
    console.log('Parsed request:', {
      from: parsedRequest.from,
      to: parsedRequest.to,
      value: parsedRequest.value.toString(),
      gas: parsedRequest.gas.toString(),
      nonce: parsedRequest.nonce.toString(),
      deadline: parsedRequest.deadline,
    });
    
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const relayer = new ethers.Wallet(process.env.RELAYER_PRIVATE_KEY!, provider);
    const forwarder = new ethers.Contract(process.env.NEXT_PUBLIC_FORWARDER_CONTRACT_ADDRESS!, FORWARDER_ABI, relayer);
    
    console.log('Verifying signature...');
    const valid = await forwarder.verify(parsedRequest, signature);
    console.log('Signature valid:', valid);
    
    if (!valid) {
      console.error('Invalid signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }
    
    console.log('Relaying meta-transaction from:', parsedRequest.from);
    const tx = await forwarder.execute(parsedRequest, signature);
    console.log('Transaction sent:', tx.hash);
    
    const receipt = await tx.wait();
    console.log('Transaction confirmed in block:', receipt.blockNumber);
    
    return NextResponse.json({
      success: true,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    });
  } catch (error: any) {
    console.error('Relay error:', error);
    console.error('Error stack:', error.stack);
    return NextResponse.json({ error: error.message || 'Failed to relay transaction' }, { status: 500 });
  }
}
