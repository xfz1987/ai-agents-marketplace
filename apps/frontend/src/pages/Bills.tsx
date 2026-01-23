import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  DollarSign,
  Calendar,
  Clock,
  FileText,
  Download,
  CheckCircle,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GET_INVOICES, GET_INVOICE_SUMMARY } from '../graphql/queries/invoices';
import { PAY_INVOICE } from '../graphql/mutations/disputes';
import { Card, CardContent, CardHeader, Badge, Button, Modal, StatCardSkeleton } from '../components/common';

interface Invoice {
  id: string;
  invoiceNo: string;
  amount: number;
  currency: string;
  amountUsd: number;
  status: string;
  dueDate: string;
  paidAt?: string;
  txHash?: string;
  createdAt: string;
  agent: {
    id: string;
    name: string;
    avatar?: string;
  };
}

const Bills: React.FC = () => {
  const [filter, setFilter] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);

  const { data: summaryData, loading: summaryLoading } = useQuery(GET_INVOICE_SUMMARY);
  const { data: invoicesData, loading: invoicesLoading, refetch } = useQuery(GET_INVOICES, {
    variables: {
      filter: filter ? { status: filter } : undefined,
      pagination: { skip: 0, take: 50 },
    },
  });

  const [payInvoice, { loading: paying }] = useMutation(PAY_INVOICE, {
    onCompleted: () => {
      toast.success('Payment recorded successfully');
      setShowPayModal(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const summary = summaryData?.invoiceSummary;
  const invoices = invoicesData?.invoices?.items || [];

  const handlePay = async () => {
    if (!selectedInvoice) return;
    // Mock transaction hash - in production this would come from actual blockchain transaction
    const mockTxHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
    await payInvoice({
      variables: {
        id: selectedInvoice.id,
        txHash: mockTxHash,
      },
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return <Badge variant="success">Paid</Badge>;
      case 'PENDING':
        return <Badge variant="warning">Pending</Badge>;
      case 'OVERDUE':
        return <Badge variant="error">Overdue</Badge>;
      case 'CANCELLED':
        return <Badge variant="default">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">Bills & Invoices</h1>
      <p className="text-gray-400 mb-8">Manage your subscription payments and invoices</p>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {summaryLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <DollarSign className="w-8 h-8 text-yellow-400" />
                  <Badge variant="warning">{summary?.pendingCount || 0} pending</Badge>
                </div>
                <p className="text-2xl font-bold text-white">
                  ${summary?.totalPending?.toFixed(2) || '0.00'}
                </p>
                <p className="text-gray-400 text-sm">Total Pending</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Calendar className="w-8 h-8 text-purple-400" />
                </div>
                <p className="text-2xl font-bold text-white">
                  {summary?.nextDueDate ? formatDate(summary.nextDueDate) : 'N/A'}
                </p>
                <p className="text-gray-400 text-sm">Next Payment</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <p className="text-2xl font-bold text-white">
                  ${summary?.yearlySpend?.toFixed(2) || '0.00'}
                </p>
                <p className="text-gray-400 text-sm">This Year</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <AlertCircle className="w-8 h-8 text-red-400" />
                  {summary?.overdueCount > 0 && (
                    <Badge variant="error">{summary.overdueCount}</Badge>
                  )}
                </div>
                <p className="text-2xl font-bold text-white">{summary?.overdueCount || 0}</p>
                <p className="text-gray-400 text-sm">Overdue</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Invoices List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Invoice History</h2>
          <div className="flex items-center space-x-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {invoicesLoading ? (
            <div className="p-8 text-center text-gray-400">Loading invoices...</div>
          ) : invoices.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No invoices yet</h3>
              <p className="text-gray-400">Your invoices will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#0f0520]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Invoice
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Agent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-500/10">
                  {invoices.map((invoice: Invoice) => (
                    <tr key={invoice.id} className="hover:bg-purple-500/5">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FileText className="w-5 h-5 text-gray-400 mr-3" />
                          <span className="text-white font-medium">{invoice.invoiceNo}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-gray-300">{invoice.agent.name}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-white font-medium">
                          {invoice.amount} {invoice.currency}
                        </span>
                        <span className="text-gray-500 text-sm ml-2">
                          (${invoice.amountUsd.toFixed(2)})
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                        {formatDate(invoice.dueDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(invoice.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {invoice.status === 'PENDING' || invoice.status === 'OVERDUE' ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedInvoice(invoice);
                              setShowPayModal(true);
                            }}
                          >
                            Pay Now
                          </Button>
                        ) : invoice.txHash ? (
                          <a
                            href={`https://etherscan.io/tx/${invoice.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-purple-400 hover:text-purple-300 text-sm"
                          >
                            View Tx <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pay Modal */}
      <Modal
        isOpen={showPayModal}
        onClose={() => setShowPayModal(false)}
        title="Pay Invoice"
        size="md"
      >
        {selectedInvoice && (
          <div className="space-y-4">
            <div className="p-4 bg-[#0f0520] rounded-lg">
              <div className="flex justify-between mb-2">
                <span className="text-gray-400">Invoice</span>
                <span className="text-white">{selectedInvoice.invoiceNo}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-400">Agent</span>
                <span className="text-white">{selectedInvoice.agent.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Amount</span>
                <span className="text-white font-semibold">
                  {selectedInvoice.amount} {selectedInvoice.currency}
                </span>
              </div>
            </div>

            <p className="text-gray-400 text-sm">
              This will initiate a blockchain transaction to pay this invoice.
            </p>

            <div className="flex space-x-3">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={() => setShowPayModal(false)}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handlePay} loading={paying}>
                Confirm Payment
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Bills;
