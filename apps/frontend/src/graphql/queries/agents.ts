import { gql } from '@apollo/client';

export const AGENT_FRAGMENT = gql`
  fragment AgentFields on Agent {
    id
    name
    tagline
    description
    avatar
    category
    tags
    version
    status
    priceModel
    priceAmount
    priceCurrency
    uptime
    successRate
    avgLatency
    totalCalls
    rating
    ratingCount
    network
    contractAddress
    ownerId
    createdAt
    updatedAt
  }
`;

export const GET_AGENTS = gql`
  ${AGENT_FRAGMENT}
  query GetAgents($filter: AgentFilterInput, $pagination: PaginationInput, $sort: AgentSortInput) {
    agents(filter: $filter, pagination: $pagination, sort: $sort) {
      items {
        ...AgentFields
        owner {
          id
          name
          walletAddress
          avatar
        }
      }
      total
      hasMore
    }
  }
`;

export const GET_AGENT = gql`
  ${AGENT_FRAGMENT}
  query GetAgent($id: String!) {
    agent(id: $id) {
      ...AgentFields
      owner {
        id
        name
        walletAddress
        avatar
      }
    }
  }
`;

export const GET_TOP_AGENTS = gql`
  ${AGENT_FRAGMENT}
  query GetTopAgents($limit: Int) {
    topAgents(limit: $limit) {
      ...AgentFields
      owner {
        id
        name
        walletAddress
      }
    }
  }
`;

export const GET_MY_AGENTS = gql`
  ${AGENT_FRAGMENT}
  query GetMyAgents {
    myAgents {
      ...AgentFields
    }
  }
`;
