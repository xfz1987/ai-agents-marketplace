import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { Bot, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { CREATE_AGENT, PUBLISH_AGENT } from '../graphql/mutations/agents';
import { Card, CardContent, Button } from '../components/common';

const CATEGORIES = [
  { value: 'DEFI_TRADING', label: 'DeFi & Trading', description: 'Trading bots, yield farming, portfolio management' },
  { value: 'SOCIAL_CONTENT', label: 'Social & Content', description: 'Social media, content creation, community management' },
  { value: 'DEV_TOOLS', label: 'Dev Tools', description: 'Code generation, testing, deployment automation' },
  { value: 'GAMING', label: 'Gaming', description: 'Game bots, NPCs, game analytics' },
  { value: 'ANALYTICS', label: 'Analytics', description: 'Data analysis, reporting, insights' },
  { value: 'OTHER', label: 'Other', description: 'Custom agents and utilities' },
];

const PRICE_MODELS = [
  { value: 'MONTHLY_RENT', label: 'Monthly Subscription', description: 'Users pay a recurring monthly fee' },
  { value: 'ONE_TIME_LICENSE', label: 'One-Time License', description: 'Users pay once for lifetime access' },
  { value: 'PER_CALL', label: 'Pay Per Call', description: 'Users pay for each API call' },
];

interface FormData {
  name: string;
  tagline: string;
  description: string;
  avatar: string;
  category: string;
  tags: string[];
  priceModel: string;
  priceAmount: number;
  priceCurrency: string;
  network: string;
}

const PublishAgent: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [tagInput, setTagInput] = useState('');
  const [formData, setFormData] = useState<FormData>({
    name: '',
    tagline: '',
    description: '',
    avatar: '',
    category: '',
    tags: [],
    priceModel: '',
    priceAmount: 0,
    priceCurrency: 'ETH',
    network: 'ethereum',
  });

  const [createAgent, { loading: creating }] = useMutation(CREATE_AGENT);
  const [publishAgent, { loading: publishing }] = useMutation(PUBLISH_AGENT);

  const updateForm = (field: keyof FormData, value: FormData[keyof FormData]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      updateForm('tags', [...formData.tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    updateForm('tags', formData.tags.filter((t) => t !== tag));
  };

  const handleSubmit = async () => {
    try {
      const { data: createData } = await createAgent({
        variables: {
          input: {
            name: formData.name,
            tagline: formData.tagline,
            description: formData.description,
            avatar: formData.avatar || undefined,
            category: formData.category,
            tags: formData.tags,
            priceModel: formData.priceModel,
            priceAmount: formData.priceAmount,
            priceCurrency: formData.priceCurrency,
            network: formData.network,
          },
        },
      });

      const agentId = createData.createAgent.id;

      await publishAgent({ variables: { id: agentId } });

      toast.success('Agent published successfully!');
      navigate(`/agents/${agentId}`);
    } catch (error: unknown) {
      toast.error((error as Error).message);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.name && formData.tagline && formData.description && formData.category;
      case 2:
        return formData.tags.length > 0;
      case 3:
        return formData.priceModel && formData.priceAmount > 0;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const steps = [
    { number: 1, title: 'Identity' },
    { number: 2, title: 'Capabilities' },
    { number: 3, title: 'Economics' },
    { number: 4, title: 'Review' },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">Publish Your AI Agent</h1>
      <p className="text-gray-400 mb-8">Create and monetize your AI agent on the marketplace</p>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((s, i) => (
          <React.Fragment key={s.number}>
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  step > s.number
                    ? 'bg-green-500 text-white'
                    : step === s.number
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-700 text-gray-400'
                }`}
              >
                {step > s.number ? <Check className="w-5 h-5" /> : s.number}
              </div>
              <span
                className={`ml-3 font-medium ${
                  step >= s.number ? 'text-white' : 'text-gray-500'
                }`}
              >
                {s.title}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-4 ${
                  step > s.number ? 'bg-purple-500' : 'bg-gray-700'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              {/* Step 1: Identity */}
              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-white">Agent Identity</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateForm('name', e.target.value)}
                      placeholder="My Awesome Agent"
                      className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Tagline</label>
                    <input
                      type="text"
                      value={formData.tagline}
                      onChange={(e) => updateForm('tagline', e.target.value)}
                      placeholder="A brief description of what your agent does"
                      className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => updateForm('description', e.target.value)}
                      placeholder="Detailed description of your agent's capabilities, use cases, and benefits..."
                      rows={5}
                      className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                    <div className="grid grid-cols-2 gap-3">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat.value}
                          onClick={() => updateForm('category', cat.value)}
                          className={`p-4 rounded-lg border text-left transition-all ${
                            formData.category === cat.value
                              ? 'border-purple-500 bg-purple-500/20'
                              : 'border-purple-500/30 hover:border-purple-500/50'
                          }`}
                        >
                          <p className="text-white font-medium">{cat.label}</p>
                          <p className="text-gray-500 text-sm">{cat.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Capabilities */}
              {step === 2 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-white">Capabilities & Tags</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Tags</label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        placeholder="Add a tag..."
                        className="flex-1 px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                      <Button onClick={addTag} variant="secondary">
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {formData.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full flex items-center space-x-2"
                        >
                          <span>{tag}</span>
                          <button onClick={() => removeTag(tag)} className="hover:text-white">
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Avatar URL (optional)
                    </label>
                    <input
                      type="url"
                      value={formData.avatar}
                      onChange={(e) => updateForm('avatar', e.target.value)}
                      placeholder="https://example.com/avatar.png"
                      className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Economics */}
              {step === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-white">Pricing Model</h2>

                  <div className="grid gap-3">
                    {PRICE_MODELS.map((pm) => (
                      <button
                        key={pm.value}
                        onClick={() => updateForm('priceModel', pm.value)}
                        className={`p-4 rounded-lg border text-left transition-all ${
                          formData.priceModel === pm.value
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-purple-500/30 hover:border-purple-500/50'
                        }`}
                      >
                        <p className="text-white font-medium">{pm.label}</p>
                        <p className="text-gray-500 text-sm">{pm.description}</p>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Price</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        value={formData.priceAmount}
                        onChange={(e) => updateForm('priceAmount', parseFloat(e.target.value) || 0)}
                        className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Currency</label>
                      <select
                        value={formData.priceCurrency}
                        onChange={(e) => updateForm('priceCurrency', e.target.value)}
                        className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      >
                        <option value="ETH">ETH</option>
                        <option value="USDC">USDC</option>
                        <option value="MATIC">MATIC</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Network</label>
                    <select
                      value={formData.network}
                      onChange={(e) => updateForm('network', e.target.value)}
                      className="w-full px-4 py-3 bg-[#0f0520] border border-purple-500/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    >
                      <option value="ethereum">Ethereum</option>
                      <option value="polygon">Polygon</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Step 4: Review */}
              {step === 4 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-white">Review & Publish</h2>

                  <div className="space-y-4">
                    <div className="p-4 bg-[#0f0520] rounded-lg">
                      <p className="text-gray-500 text-sm">Name</p>
                      <p className="text-white font-medium">{formData.name}</p>
                    </div>
                    <div className="p-4 bg-[#0f0520] rounded-lg">
                      <p className="text-gray-500 text-sm">Tagline</p>
                      <p className="text-white">{formData.tagline}</p>
                    </div>
                    <div className="p-4 bg-[#0f0520] rounded-lg">
                      <p className="text-gray-500 text-sm">Category</p>
                      <p className="text-white">
                        {CATEGORIES.find((c) => c.value === formData.category)?.label}
                      </p>
                    </div>
                    <div className="p-4 bg-[#0f0520] rounded-lg">
                      <p className="text-gray-500 text-sm">Pricing</p>
                      <p className="text-white">
                        {formData.priceAmount} {formData.priceCurrency} -{' '}
                        {PRICE_MODELS.find((p) => p.value === formData.priceModel)?.label}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                {step > 1 ? (
                  <Button variant="ghost" onClick={() => setStep(step - 1)}>
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                ) : (
                  <div />
                )}

                {step < 4 ? (
                  <Button onClick={() => setStep(step + 1)} disabled={!canProceed()}>
                    Next
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} loading={creating || publishing}>
                    Publish Agent
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        <div>
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Preview</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{formData.name || 'Agent Name'}</p>
                    <p className="text-gray-500 text-sm">
                      {CATEGORIES.find((c) => c.value === formData.category)?.label || 'Category'}
                    </p>
                  </div>
                </div>
                <p className="text-gray-400 text-sm">{formData.tagline || 'Your tagline here...'}</p>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-purple-500/10 text-purple-300 text-xs rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="pt-4 border-t border-purple-500/20">
                  <p className="text-white font-semibold">
                    {formData.priceAmount || '0'} {formData.priceCurrency}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PublishAgent;
