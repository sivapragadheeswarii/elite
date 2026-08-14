import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTradeById, updateTrade } from '../../redux/slices/tradeSlice';
import AddTradeForm from '../../components/journal/AddTradeForm';
import Loader from '../../components/common/Loader';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const EditTradePage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedTrade, loading } = useSelector((state) => state.trade);

  useEffect(() => {
    if (id) {
      dispatch(fetchTradeById(id));
    }
  }, [id, dispatch]);

  const handleSubmitEdit = async (formData) => {
    try {
      const result = await dispatch(updateTrade({ id, tradeData: formData }));
      if (updateTrade.fulfilled.match(result)) {
        toast.success('Trade updated successfully!');
        navigate('/journal/history');
      } else {
        toast.error(result.payload || 'Failed to update trade.');
      }
    } catch (err) {
      toast.error('An error occurred while updating the trade.');
    }
  };

  if (loading && !selectedTrade) {
    return <Loader label="Fetching trade details..." />;
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full font-sans">
      <div className="flex flex-col gap-1">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer w-fit mb-1"
        >
          <ArrowLeft className="w-4 h-4" /> Back to History
        </button>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Edit Trade
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          Modify trade execution parameters and updates
        </p>
      </div>

      {selectedTrade && (
        <AddTradeForm
          initialValues={selectedTrade}
          onSubmit={handleSubmitEdit}
          loading={loading}
          isEdit={true}
        />
      )}
    </div>
  );
};

export default EditTradePage;
