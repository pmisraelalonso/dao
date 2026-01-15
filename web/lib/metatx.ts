import { ethers } from 'ethers';

export interface ForwardRequest {
  from: string;
  to: string;
  value: bigint;
  gas: bigint;
  nonce: bigint;
  deadline: number;
  data: string;
}

export async function signMetaTxRequest(signer: ethers.Signer, forwarder: ethers.Contract, input: ForwardRequest): Promise<{ signature: string; request: ForwardRequest }> {
  const request = { ...input };
  const domain = {
    name: 'MinimalForwarder',
    version: '1',
    chainId: await signer.provider!.getNetwork().then(n => n.chainId),
    verifyingContract: await forwarder.getAddress(),
  };
  const types = {
    ForwardRequest: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'gas', type: 'uint256' },
      { name: 'nonce', type: 'uint256' },
      { name: 'deadline', type: 'uint48' },
      { name: 'data', type: 'bytes' },
    ],
  };
  const signature = await signer.signTypedData(domain, types, request);
  return { signature, request };
}

export async function buildRequest(forwarder: ethers.Contract, from: string, to: string, data: string): Promise<ForwardRequest> {
  const nonce = await forwarder.getNonce(from);
  return {
    from,
    to,
    value: 0n,
    gas: 1000000n,
    nonce,
    deadline: Math.floor(Date.now() / 1000) + 3600,
    data,
  };
}

export async function relayMetaTx(signature: string, request: ForwardRequest): Promise<any> {
  // Convert BigInt values to strings for JSON serialization
  const serializableRequest = {
    from: request.from,
    to: request.to,
    value: request.value.toString(),
    gas: request.gas.toString(),
    nonce: request.nonce.toString(),
    deadline: request.deadline,
    data: request.data,
  };
  
  const response = await fetch('/api/relay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ signature, request: serializableRequest }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Relay failed');
  }
  const result = await response.json();
  return result;
}
