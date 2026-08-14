import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createTrade } from '../../redux/slices/tradeSlice';
import AddTradeForm from '../../components/journal/AddTradeForm';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const AddTradePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.trade);

  const handleSubmitTrade = async (formData) => {
    try {
      const result = await dispatch(createTrade(formData));
      if (createTrade.fulfilled.match(result)) {
        toast.success('Trade logged successfully to your journal!');
        navigate('/');
      } else {
        toast.error(result.payload || 'Failed to save trade.');
      }
    } catch (err) {
      toast.error('An error occurred while saving the trade.');
    }
  };

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6 max-w-5xl mx-auto w-full font-sans">
      {/* Header & Back Action */}
      <div className="flex flex-col gap-0.5 sm:gap-1">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer w-fit mb-0.5"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Back to Dashboard
        </button>
        <h1 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Add Trade to Journal
        </h1>
        <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
          Log execution parameters, risk details, brokerage fees, psychology, and chart screenshots
        </p>
      </div>

      {/* Main SaaS Form Component */}
      <AddTradeForm onSubmit={handleSubmitTrade} loading={loading} />
    </div>
  );
};

export default AddTradePage;
