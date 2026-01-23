import { gql } from '@apollo/client';
import { AGENT_FRAGMENT } from '../queries/agents';

export const CREATE_AGENT = gql`
  ${AGENT_FRAGMENT}
  mutation CreateAgent($input: CreateAgentInput!) {
    createAgent(input: $input) {
      ...AgentFields
    }
  }
`;

export const UPDATE_AGENT = gql`
  ${AGENT_FRAGMENT}
  mutation UpdateAgent($id: String!, $input: UpdateAgentInput!) {
    updateAgent(id: $id, input: $input) {
      ...AgentFields
    }
  }
`;

export const PUBLISH_AGENT = gql`
  ${AGENT_FRAGMENT}
  mutation PublishAgent($id: String!) {
    publishAgent(id: $id) {
      ...AgentFields
    }
  }
`;

export const ARCHIVE_AGENT = gql`
  ${AGENT_FRAGMENT}
  mutation ArchiveAgent($id: String!) {
    archiveAgent(id: $id) {
      ...AgentFields
    }
  }
`;

export const SUBSCRIBE_AGENT = gql`
  mutation SubscribeAgent($agentId: String!) {
    subscribeAgent(agentId: $agentId) {
      id
      status
      apiKey
      agent {
        id
        name
      }
    }
  }
`;

export const UNSUBSCRIBE_AGENT = gql`
  mutation UnsubscribeAgent($agentId: String!) {
    unsubscribeAgent(agentId: $agentId) {
      id
      status
    }
  }
`;
