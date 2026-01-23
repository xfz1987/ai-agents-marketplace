import React, { useState } from 'react';
import { Book, Code, Zap, Shield, Bot, ChevronRight, Copy, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardContent, Button } from '../components/common';

const DOCS_SECTIONS = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: Zap,
    content: `
# Getting Started with Aladdin Protocol

Welcome to the Aladdin Protocol AI Agent Marketplace. This guide will help you get started with using and publishing AI agents on our platform.

## Prerequisites

- A Web3 wallet (MetaMask recommended)
- ETH or MATIC for transactions
- Basic understanding of blockchain technology

## Quick Start

1. **Connect your wallet** - Click the "Connect Wallet" button in the header
2. **Browse agents** - Explore the marketplace to find AI agents that suit your needs
3. **Subscribe** - Select an agent and subscribe using your preferred payment method
4. **Get API Key** - Once subscribed, you'll receive an API key to access the agent

## Supported Networks

- Ethereum Mainnet
- Polygon (MATIC)
- Sepolia Testnet (for development)
    `,
  },
  {
    id: 'api-reference',
    title: 'API Reference',
    icon: Code,
    content: `
# API Reference

## Authentication

All API requests require authentication via your API key:

\`\`\`bash
curl -X POST https://api.aladdin.protocol/v1/agents/call \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"agentId": "agent-id", "input": {...}}'
\`\`\`

## Endpoints

### Call Agent
\`POST /v1/agents/call\`

Execute an AI agent with the provided input.

**Request Body:**
\`\`\`json
{
  "agentId": "string",
  "input": {
    // Agent-specific input parameters
  },
  "options": {
    "timeout": 30000,
    "stream": false
  }
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    // Agent output
  },
  "usage": {
    "tokens": 150,
    "latency": 234
  }
}
\`\`\`

### List Subscriptions
\`GET /v1/subscriptions\`

Get all your active subscriptions.

### Get Agent Details
\`GET /v1/agents/:id\`

Get detailed information about a specific agent.
    `,
  },
  {
    id: 'sdk',
    title: 'SDK Usage',
    icon: Bot,
    content: `
# SDK Usage

## Installation

\`\`\`bash
npm install @aladdin/sdk
# or
yarn add @aladdin/sdk
# or
pnpm add @aladdin/sdk
\`\`\`

## Basic Usage

\`\`\`typescript
import { AladdinClient } from '@aladdin/sdk';

// Initialize the client
const client = new AladdinClient({
  apiKey: process.env.ALADDIN_API_KEY,
  network: 'ethereum', // or 'polygon'
});

// Call an agent
async function main() {
  const response = await client.agents.call({
    agentId: 'your-agent-id',
    input: {
      query: 'Analyze the current DeFi market trends',
    },
  });

  console.log(response.data);
}

main();
\`\`\`

## Streaming Responses

\`\`\`typescript
const stream = await client.agents.stream({
  agentId: 'your-agent-id',
  input: { query: 'Generate a report...' },
});

for await (const chunk of stream) {
  process.stdout.write(chunk.text);
}
\`\`\`

## Error Handling

\`\`\`typescript
import { AladdinError } from '@aladdin/sdk';

try {
  const response = await client.agents.call({ ... });
} catch (error) {
  if (error instanceof AladdinError) {
    console.error('API Error:', error.code, error.message);
  }
}
\`\`\`
    `,
  },
  {
    id: 'publishing',
    title: 'Publishing Agents',
    icon: Book,
    content: `
# Publishing Your AI Agent

## Overview

Aladdin Protocol allows developers to publish and monetize their AI agents. This guide covers the process of creating and publishing an agent.

## Requirements

1. **Agent Implementation** - Your agent must be accessible via a REST API or WebSocket
2. **Documentation** - Clear description of capabilities and usage
3. **Pricing Model** - Choose from monthly subscription, one-time license, or per-call pricing

## Publishing Steps

### 1. Prepare Your Agent

Ensure your agent meets our technical requirements:
- Response time under 30 seconds
- Support for JSON input/output
- Proper error handling
- Rate limiting support

### 2. Create Agent Listing

Navigate to the "Publish Agent" page and fill in:
- Name and description
- Category and tags
- Pricing details
- API endpoint configuration

### 3. Testing

Before publishing, test your agent thoroughly:
- Use our sandbox environment
- Verify all edge cases
- Check performance metrics

### 4. Submit for Review

Our team will review your agent for:
- Security compliance
- Performance standards
- Content guidelines

### 5. Go Live

Once approved, your agent will be listed on the marketplace!

## Best Practices

- Provide comprehensive documentation
- Set competitive pricing
- Respond quickly to user feedback
- Keep your agent updated
    `,
  },
  {
    id: 'governance',
    title: 'DAO Governance',
    icon: Shield,
    content: `
# DAO Governance

## Overview

Aladdin Protocol is governed by its community through a decentralized autonomous organization (DAO). Token holders can participate in governance decisions.

## Governance Token

The ALAD token grants voting rights in the DAO:
- 1 ALAD = 1 vote
- Tokens can be delegated to other addresses
- Minimum holding period for voting eligibility

## Proposal Process

### 1. Discussion Phase (3 days)
- Community discussion on forums
- Gather feedback and refine proposal

### 2. Voting Phase (7 days)
- Token holders cast their votes
- Options: For, Against, Abstain

### 3. Execution Phase
- If passed, proposal is queued for execution
- Time-lock period for security

## Dispute Resolution

The DAO handles disputes between buyers and sellers:

1. **Filing a Dispute**
   - Provide evidence and description
   - Escrow funds are locked

2. **Voting Period**
   - DAO members review evidence
   - Vote on resolution (Refund Buyer / Release Funds)

3. **Execution**
   - Winning option is executed automatically
   - Funds are distributed accordingly

## Participation Rewards

Active governance participants earn rewards:
- Voting rewards
- Proposal rewards (if passed)
- Dispute resolution rewards
    `,
  },
];

const Docs: React.FC = () => {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const currentSection = DOCS_SECTIONS.find((s) => s.id === activeSection);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success('Code copied to clipboard');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const renderMarkdown = (content: string) => {
    const lines = content.trim().split('\n');
    const elements: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeContent = '';
    let codeLanguage = '';

    lines.forEach((line, index) => {
      if (line.startsWith('```')) {
        if (inCodeBlock) {
          // End code block
          elements.push(
            <div key={`code-${index}`} className="relative my-4">
              <div className="absolute top-2 right-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyCode(codeContent.trim())}
                >
                  {copiedCode === codeContent.trim() ? (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <pre className="bg-[#0f0520] p-4 rounded-lg overflow-x-auto">
                <code className="text-sm text-gray-300">{codeContent.trim()}</code>
              </pre>
            </div>
          );
          codeContent = '';
          inCodeBlock = false;
        } else {
          // Start code block
          codeLanguage = line.slice(3);
          inCodeBlock = true;
        }
      } else if (inCodeBlock) {
        codeContent += line + '\n';
      } else if (line.startsWith('# ')) {
        elements.push(
          <h1 key={index} className="text-3xl font-bold text-white mt-8 mb-4">
            {line.slice(2)}
          </h1>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={index} className="text-2xl font-semibold text-white mt-6 mb-3">
            {line.slice(3)}
          </h2>
        );
      } else if (line.startsWith('### ')) {
        elements.push(
          <h3 key={index} className="text-xl font-medium text-white mt-4 mb-2">
            {line.slice(4)}
          </h3>
        );
      } else if (line.startsWith('- ')) {
        elements.push(
          <li key={index} className="text-gray-300 ml-4 mb-1">
            {line.slice(2)}
          </li>
        );
      } else if (line.match(/^\d+\. /)) {
        elements.push(
          <li key={index} className="text-gray-300 ml-4 mb-1 list-decimal">
            {line.replace(/^\d+\. /, '')}
          </li>
        );
      } else if (line.startsWith('**') && line.endsWith('**')) {
        elements.push(
          <p key={index} className="text-white font-semibold my-2">
            {line.slice(2, -2)}
          </p>
        );
      } else if (line.includes('`') && !line.startsWith('`')) {
        // Inline code
        const parts = line.split(/`([^`]+)`/);
        elements.push(
          <p key={index} className="text-gray-300 my-2">
            {parts.map((part, i) =>
              i % 2 === 1 ? (
                <code key={i} className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded text-sm">
                  {part}
                </code>
              ) : (
                part
              )
            )}
          </p>
        );
      } else if (line.trim()) {
        elements.push(
          <p key={index} className="text-gray-300 my-2">
            {line}
          </p>
        );
      }
    });

    return elements;
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center space-x-4 mb-8">
        <Book className="w-10 h-10 text-purple-400" />
        <div>
          <h1 className="text-3xl font-bold text-white">Documentation</h1>
          <p className="text-gray-400">Learn how to use Aladdin Protocol</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              <nav className="space-y-1">
                {DOCS_SECTIONS.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                        activeSection === section.id
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-5 h-5" />
                        <span>{section.title}</span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          activeSection === section.id ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-8">
              {currentSection && renderMarkdown(currentSection.content)}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Docs;
