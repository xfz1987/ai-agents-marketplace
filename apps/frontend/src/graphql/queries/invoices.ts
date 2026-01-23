import { gql } from '@apollo/client';

export const INVOICE_FRAGMENT = gql`
  fragment InvoiceFields on Invoice {
    id
    invoiceNo
    amount
    currency
    amountUsd
    status
    dueDate
    paidAt
    txHash
    createdAt
    agent {
      id
      name
      avatar
    }
  }
`;

export const GET_INVOICES = gql`
  ${INVOICE_FRAGMENT}
  query GetInvoices($filter: InvoiceFilterInput, $pagination: InvoicePaginationInput) {
    invoices(filter: $filter, pagination: $pagination) {
      items {
        ...InvoiceFields
      }
      total
      hasMore
    }
  }
`;

export const GET_INVOICE = gql`
  ${INVOICE_FRAGMENT}
  query GetInvoice($id: String!) {
    invoice(id: $id) {
      ...InvoiceFields
    }
  }
`;

export const GET_INVOICE_SUMMARY = gql`
  query GetInvoiceSummary {
    invoiceSummary {
      totalPending
      totalPaid
      yearlySpend
      nextDueDate
      nextDueAmount
      pendingCount
      overdueCount
    }
  }
`;
