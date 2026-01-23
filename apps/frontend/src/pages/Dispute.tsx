import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import {
  ChevronLeft,
  Clock,
  Scale,
  FileText,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GET_DISPUTE, GET_VOTE_SUMMARY } from '../graphql/queries/disputes';
import { CAST_VOTE, SUBMIT_EVIDENCE } from '../graphql/mutations/disputes';
import { Card, CardContent, CardHeader, Badge, Button, Skeleton } from '../components/common';

const Dispute: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [evidenceContent, setEvidenceContent] = useState('');

  const { data, loading, refetch } = useQuery(GET_DISPUTE, {
    variables: { id },
    skip: !id,
  });

  const { data: voteSummaryData, refetch: refetchVotes } = useQuery(GET_VOTE_SUMMARY, {
    variables: { disputeId: id },
    skip: !id,
  });

  const [castVote, { loading: voting }] = useMutation(CAST_VOTE, {
    onCompleted: () => {
      toast.success('Vote cast successfully');
      refetchVotes();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const [submitEvidence, { loading: submitting }] = useMutation(SUBMIT_EVIDENCE, {
    onCompleted: () => {
      toast.success('Evidence submitted');
      setEvidenceContent('');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const dispute = data?.dispute;
  const voteSummary = voteSummaryData?.voteSummary;

  const handleVote = (choice: 'REFUND_BUYER' | 'RELEASE_FUNDS') => {
    if (!id) return;
    castVote({ variables: { input: { disputeId: id, choice } } });
  };

  const handleSubmitEvidence = () => {
    if (!id || !evidenceContent.trim()) return;
    submitEvidence({
      variables: {
        input: { disputeId: id, content: evidenceContent },
      },
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Badge variant="info">Open</Badge>;
      case 'VOTING':
        return <Badge variant="warning">Voting</Badge>;
      case 'RESOLVED':
        return <Badge variant="success">Resolved</Badge>;
      case 'CLOSED':
        return <Badge variant="default">Closed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return <Badge variant="error">Critical</Badge>;
      case 'HIGH':
        return <Badge variant="warning">High</Badge>;
      case 'MEDIUM':
        return <Badge variant="info">Medium</Badge>;
      case 'LOW':
        return <Badge variant="default">Low</Badge>;
      default:
        return <Badge>{priority}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-48 mb-6" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!dispute) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <Scale className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Dispute not found</h2>
        <Link to="/dashboard" className="text-purple-400 hover:text-purple-300">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const totalWeight = (voteSummary?.refundBuyerWeight || 0) + (voteSummary?.releaseFundsWeight || 0);
  const refundPercentage = totalWeight > 0
    ? ((voteSummary?.refundBuyerWeight || 0) / totalWeight) * 100
    : 50;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <Link
        to="/dashboard"
        className="inline-flex items-center text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ChevronLeft className="w-5 h-5 mr-1" />
        Back to Dashboard
      </Link>

      {/* Dispute Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-gray-500">{dispute.caseNo}</span>
                {getStatusBadge(dispute.status)}
                {getPriorityBadge(dispute.priority)}
              </div>
              <h1 className="text-2xl font-bold text-white">{dispute.title}</h1>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Escrow Amount</p>
              <p className="text-xl font-bold text-white">
                {dispute.escrowAmount} {dispute.escrowCurrency}
              </p>
            </div>
          </div>

          <p className="text-gray-300 mb-4">{dispute.description}</p>

          {/* Timeline */}
          {dispute.votingEndsAt && (
            <div className="flex items-center text-gray-400 text-sm">
              <Clock className="w-4 h-4 mr-2" />
              Voting ends: {new Date(dispute.votingEndsAt).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parties */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-white flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Parties Involved
              </h2>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-[#0f0520] rounded-lg">
                <p className="text-gray-500 text-sm mb-2">Plaintiff (Buyer)</p>
                <p className="text-white font-medium">
                  {dispute.plaintiff.name || 'Anonymous'}
                </p>
                <p className="text-gray-500 text-sm">
                  {dispute.plaintiff.walletAddress.slice(0, 6)}...
                  {dispute.plaintiff.walletAddress.slice(-4)}
                </p>
              </div>
              <div className="p-4 bg-[#0f0520] rounded-lg">
                <p className="text-gray-500 text-sm mb-2">Defendant (Seller)</p>
                <p className="text-white font-medium">
                  {dispute.defendant.name || 'Anonymous'}
                </p>
                <p className="text-gray-500 text-sm">
                  {dispute.defendant.walletAddress.slice(0, 6)}...
                  {dispute.defendant.walletAddress.slice(-4)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Evidence */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-white flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Evidence
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {dispute.evidence?.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No evidence submitted yet</p>
              ) : (
                dispute.evidence?.map((e: { id: string; content: string; createdAt: string; user: { name?: string; walletAddress: string } }) => (
                  <div key={e.id} className="p-4 bg-[#0f0520] rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">
                        {e.user.name || e.user.walletAddress.slice(0, 8)}...
                      </span>
                      <span className="text-gray-500 text-sm">
                        {new Date(e.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-300">{e.content}</p>
                  </div>
                ))
              )}

              {(dispute.status === 'OPEN' || dispute.status === 'VOTING') && (
                <div className="pt-4 border-t border-purple-500/20">
                  <textarea
                    value={evidenceContent}
                    onChange={(e) => setEvidenceContent(e.target.value)}
                    placeholder="Submit your evidence..."
                    rows={3}
                    className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
                  />
                  <Button
                    className="mt-2"
                    onClick={handleSubmitEvidence}
                    loading={submitting}
                    disabled={!evidenceContent.trim()}
                  >
                    Submit Evidence
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Voting Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-white flex items-center">
                <Scale className="w-5 h-5 mr-2" />
                DAO Vote
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Vote Progress */}
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-green-400">Refund Buyer</span>
                  <span className="text-purple-400">Release Funds</span>
                </div>
                <div className="h-4 bg-purple-500/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-green-400"
                    style={{ width: `${refundPercentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>{voteSummary?.refundBuyerWeight || 0} weight</span>
                  <span>{voteSummary?.releaseFundsWeight || 0} weight</span>
                </div>
              </div>

              <div className="text-center py-2">
                <p className="text-gray-400 text-sm">Total Votes</p>
                <p className="text-2xl font-bold text-white">
                  {voteSummary?.totalVotes || 0}
                </p>
              </div>

              {(dispute.status === 'OPEN' || dispute.status === 'VOTING') && (
                <>
                  <div className="pt-4 border-t border-purple-500/20 space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleVote('REFUND_BUYER')}
                      loading={voting}
                    >
                      <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                      Vote: Refund Buyer
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleVote('RELEASE_FUNDS')}
                      loading={voting}
                    >
                      <XCircle className="w-5 h-5 mr-2 text-purple-400" />
                      Vote: Release Funds
                    </Button>
                  </div>

                  <p className="text-gray-500 text-xs text-center">
                    Voting weight is based on your DAO token holdings
                  </p>
                </>
              )}

              {dispute.status === 'RESOLVED' && (
                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-center">
                  <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                  <p className="text-green-400 font-medium">Dispute Resolved</p>
                  <p className="text-gray-400 text-sm mt-1">
                    {new Date(dispute.resolvedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Agent Info */}
          <Card>
            <CardHeader>
              <h3 className="text-sm font-medium text-gray-400">Related Agent</h3>
            </CardHeader>
            <CardContent>
              <Link
                to={`/agents/${dispute.agent.id}`}
                className="flex items-center space-x-3 hover:bg-purple-500/10 p-2 -m-2 rounded-lg transition-colors"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg" />
                <span className="text-white font-medium">{dispute.agent.name}</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dispute;
