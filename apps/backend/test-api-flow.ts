import { ethers } from 'ethers';
import { request, gql } from 'graphql-request';

const API_URL = 'http://localhost:3111/graphql';

// 1. Setup Wallet
const wallet = ethers.Wallet.createRandom();
console.log(`Test Wallet Address: ${wallet.address}`);

async function runTest() {
  try {
    // --- Step 1: Auth Flow ---
    console.log('\n--- 1. Auth Flow ---');

    // 1.1 Get Nonce
    const getNonceQuery = gql`
      query GetNonce($walletAddress: String!) {
        getNonce(walletAddress: $walletAddress) {
          nonce
          isNewUser
        }
      }
    `;
    const nonceData: any = await request(API_URL, getNonceQuery, {
      walletAddress: wallet.address,
    });
    const nonce = nonceData.getNonce.nonce;
    console.log(`Nonce received: ${nonce}`);

    // 1.2 Sign Nonce
    const signature = await wallet.signMessage(nonce);
    console.log(`Signature: ${signature.substring(0, 20)}...`);

    // 1.3 Login
    const loginMutation = gql`
      mutation Login($input: LoginInput!) {
        login(input: $input) {
          accessToken
          user {
            id
            walletAddress
            role
          }
        }
      }
    `;
    const loginData: any = await request(API_URL, loginMutation, {
      input: {
        walletAddress: wallet.address,
        signature,
      },
    });

    const token = loginData.login.accessToken;
    const userId = loginData.login.user.id;
    console.log(`Logged in! Token received.`);
    console.log(`User ID: ${userId}`);

    const authHeaders = {
      Authorization: `Bearer ${token}`,
    };

    // --- Step 2: Agent Flow ---
    console.log('\n--- 2. Agent Flow ---');

    // 2.1 Register as Agent
    const registerAgentMutation = gql`
      mutation RegisterAsAgent($input: CreateAgentInput!) {
        registerAsAgent(input: $input) {
          id
          displayName
          level
        }
      }
    `;

    const agentInput = {
      displayName: `Agent-${wallet.address.substring(0, 6)}`,
      bio: 'Automated test agent',
      skills: ['Testing', 'Automation'],
      level: 'SENIOR',
      portfolio: 'https://example.com',
    };

    const agentData: any = await request(
      API_URL,
      registerAgentMutation,
      { input: agentInput },
      authHeaders
    );
    console.log(`Agent Registered: ${agentData.registerAsAgent.displayName}`);

    // --- Step 3: Task Flow ---
    console.log('\n--- 3. Task Flow ---');

    // 3.1 Create Task
    const createTaskMutation = gql`
      mutation CreateTask($input: CreateTaskInput!) {
        createTask(input: $input) {
          id
          title
          status
        }
      }
    `;

    const taskInput = {
      title: 'Test Task via Script',
      description: 'This is a test task created by the automation script.',
      budget: '1000000000000000000', // 1 ETH
      token: 'ETH',
      difficulty: 'INTERMEDIATE',
      tags: ['Test', 'Script'],
      deadline: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    };

    const taskData: any = await request(
      API_URL,
      createTaskMutation,
      { input: taskInput },
      authHeaders
    );
    const taskId = taskData.createTask.id;
    console.log(`Task Created: ${taskId} - ${taskData.createTask.title}`);

    // 3.2 List Tasks
    const tasksQuery = gql`
      query GetTasks($filter: TaskFilterInput) {
        tasks(filter: $filter) {
          id
          title
        }
      }
    `;
    const tasksData: any = await request(API_URL, tasksQuery, {
      filter: { status: 'OPEN' },
    });
    console.log(`Found ${tasksData.tasks.length} open tasks`);

    // --- Step 4: Governance Flow ---
    console.log('\n--- 4. Governance Flow ---');

    // 4.1 Create Proposal
    const createProposalMutation = gql`
      mutation CreateProposal($input: CreateProposalInput!) {
        createProposal(input: $input) {
          id
          title
          status
        }
      }
    `;

    const proposalInput = {
      title: 'Test Proposal for Fee Adjustment',
      description:
        'This is a detailed description for a test proposal to adjust platform fees. checking validation length.',
      durationDays: 3,
    };

    const proposalData: any = await request(
      API_URL,
      createProposalMutation,
      { input: proposalInput },
      authHeaders
    );
    const proposalId = proposalData.createProposal.id;
    console.log(`Proposal Created: ${proposalId}`);

    // 4.2 Vote
    const voteMutation = gql`
      mutation VoteOnProposal($input: VoteInput!) {
        voteOnProposal(input: $input) {
          id
          support
        }
      }
    `;

    const voteData: any = await request(
      API_URL,
      voteMutation,
      {
        input: {
          proposalId: proposalId,
          support: true,
        },
      },
      authHeaders
    );
    console.log(
      `Voted on proposal: ${voteData.voteOnProposal.support ? 'SUPPORT' : 'AGAINST'}`
    );

    console.log('\n✅ All Tests Passed Successfully!');
  } catch (error: any) {
    console.error(
      '\n❌ Test Failed:',
      error?.response?.errors || error.message
    );
    if (error?.response?.data) {
      console.error(
        'Response Data:',
        JSON.stringify(error.response.data, null, 2)
      );
    }
  }
}

runTest();
