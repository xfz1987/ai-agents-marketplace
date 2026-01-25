import { createWalletClient, createPublicClient, http, parseEther } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { localhost } from 'viem/chains';
import { request } from 'graphql-request';

// 配置
const BACKEND_URL = 'http://localhost:3111/graphql';
// Anvil Account #0
const PRIVATE_KEY =
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';

const AGENT_REGISTRY_ABI = [
  {
    inputs: [
      { internalType: 'string', name: 'metadataURI', type: 'string' },
      { internalType: 'string', name: 'serviceUrl', type: 'string' },
    ],
    name: 'registerAgent',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

async function main() {
  console.log('🚀 开始全链路集成测试：Agent 发布流程');

  const account = privateKeyToAccount(PRIVATE_KEY);
  const client = createWalletClient({
    account,
    chain: localhost,
    transport: http(),
  });

  const publicClient = createPublicClient({
    chain: localhost,
    transport: http(),
  });

  console.log(`👤 测试账户: ${account.address}`);

  // 1. 获取 Nonce (后端)
  console.log('\n1️⃣ 请求后端 Nonce...');
  const nonceQuery = `
    query GetNonce($walletAddress: String!) {
      getNonce(walletAddress: $walletAddress) {
        nonce
        isNewUser
      }
    }
  `;

  try {
    const nonceData: any = await request(BACKEND_URL, nonceQuery, {
      walletAddress: account.address,
    });
    const nonce = nonceData.getNonce.nonce;
    console.log(`✅ 获取 Nonce 成功: ${nonce}`);

    // 2. 签名登录 (后端)
    console.log('\n2️⃣ 签名并登录...');
    const signature = await account.signMessage({ message: nonce });

    const loginMutation = `
      mutation Login($input: LoginInput!) {
        login(input: $input) {
          accessToken
          user {
            id
            walletAddress
          }
        }
      }
    `;

    const loginData: any = await request(BACKEND_URL, loginMutation, {
      input: {
        walletAddress: account.address,
        signature,
      },
    });

    const token = loginData.login.accessToken;
    console.log(`✅ 登录成功, Token: ${token.substring(0, 20)}...`);

    // 3. 链上注册 (合约)
    console.log('\n3️⃣ 执行链上注册 (registerAgent)...');

    // 随机生成一些测试数据
    const serviceUrl = `http://localhost:8080/agent/${Date.now()}`;
    const metadataURI = `ipfs://test-cid-${Date.now()}`;

    const hash = await client.writeContract({
      address: CONTRACT_ADDRESS,
      abi: AGENT_REGISTRY_ABI,
      functionName: 'registerAgent',
      args: [metadataURI, serviceUrl],
    });

    console.log(`⏳ 交易已发送: ${hash}`);
    await publicClient.waitForTransactionReceipt({ hash });
    console.log('✅ 链上交易确认成功');

    // 4. 提交资料 (后端)
    console.log('\n4️⃣ 提交 Agent 资料到后端...');

    const registerMutation = `
      mutation RegisterAsAgent($input: CreateAgentInput!) {
        registerAsAgent(input: $input) {
          id
          displayName
          serviceUrl
          level
        }
      }
    `;

    const profileInput = {
      displayName: `Test Agent ${Date.now()}`,
      bio: 'Automated test agent',
      portfolio: 'https://github.com/test',
      serviceUrl: serviceUrl, // 必须包含 mastra 或 localhost
      skills: ['Testing', 'Automation'],
      level: 'JUNIOR',
    };

    // 设置 Auth Header
    const clientWithAuth = {
      ...request,
      setHeader: (key: string, value: string) => {},
    };

    // 使用 fetch 直接调用以能够设置 Authorization header，graphql-request 简单用法不够
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: registerMutation,
        variables: { input: profileInput },
      }),
    });

    const result: any = await response.json();

    if (result.errors) {
      throw new Error(JSON.stringify(result.errors, null, 2));
    }

    console.log('✅ 后端注册成功:', result.data.registerAsAgent);

    console.log('\n🎉🎉🎉 全链路测试通过！所有环节均正常工作。');
  } catch (error) {
    console.error('\n❌ 测试失败:', error);
    process.exit(1);
  }
}

main();
