import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { ImageUpload } from '@/components/ImageUpload/ImageUpload';
import { useSubscription } from '@/contexts/SubscriptionContext';

export default function UploadPage() {
  const { userTier } = useSubscription();
  const [brushType, setBrushType] = useState('sine');
  const [sonificationMode, setSonificationMode] = useState('timeline');

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0c] via-[#111115] to-[#0a0a0c]">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/"
              className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="font-medium">Back to Canvas</span>
            </Link>
            
            <div className="flex items-center gap-4">
              <div className="text-sm text-white/60">
                {userTier === 'pro' ? 'Pro Account' : 'Free Account'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="py-8">
          <ImageUpload 
            onGenerateSound={(audioData) => {
              console.log('Generated audio:', audioData);
            }}
            brushType={brushType}
            sonificationMode={sonificationMode}
          />
        </div>
      </main>
    </div>
  );
}