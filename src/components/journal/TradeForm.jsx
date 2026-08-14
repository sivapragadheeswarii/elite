import React, { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { MARKETS, TRADE_TYPES } from '../../constants';
import { formatDateForInput, formatCurrency } from '../../utils/formatters';
import { Save, RotateCcw, DollarSign, Calendar, Clock, Tag } from 'lucide-react';

const TradeForm = ({
  initialValues = null,
  onSubmit,
  loading = false,
  isEdit = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      tradeDate: formatDateForInput(new Date()),
      entryTime: '',
      exitTime: '',
      market: 'Stock',
      symbol: '',
      tradeType: 'Buy',
      entryPrice: '',
      exitPrice: '',
      quantity: '',
      notes: '',
    },
  });

  // Pre-populate form on edit mode
  useEffect(() => {
    if (initialValues) {
      reset({
        tradeDate: formatDateForInput(initialValues.tradeDate),
        entryTime: initialValues.entryTime || '',
        exitTime: initialValues.exitTime || '',
        market: initialValues.market || 'Stock',
        symbol: initialValues.symbol || '',
        tradeType: initialValues.tradeType || 'Buy',
        entryPrice: initialValues.entryPrice || '',
        exitPrice: initialValues.exitPrice || '',
        quantity: initialValues.quantity || '',
        notes: initialValues.notes || '',
      });
    }
  }, [initialValues, reset]);

  // Real-time PnL computation watch
  const tradeType = useWatch({ control, name: 'tradeType' });
  const entryPrice = useWatch({ control, name: 'entryPrice' });
  const exitPrice = useWatch({ control, name: 'exitPrice' });
  const quantity = useWatch({ control, name: 'quantity' });

  const entry = Number(entryPrice) || 0;
  const exit = Number(exitPrice) || 0;
  const qty = Number(quantity) || 0;

  let calculatedPnL = 0;
  let status = 'Breakeven';

  if (entry > 0 && exit > 0 && qty > 0) {
    if (tradeType === 'Buy') {
      calculatedPnL = (exit - entry) * qty;
    } else if (tradeType === 'Sell') {
      calculatedPnL = (entry - exit) * qty;
    }

    if (calculatedPnL > 0) status = 'Win';
    else if (calculatedPnL < 0) status = 'Loss';
    else status = 'Breakeven';
  }

  const handleResetForm = () => {
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {/* Section 1: Trade Information */}
      <Card title="1. Trade Information">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Trade Date"
            type="date"
            required
            icon={Calendar}
            error={errors.tradeDate?.message}
            {...register('tradeDate', { required: 'Trade date is required' })}
          />

          <Input
            label="Entry Time"
            type="time"
            icon={Clock}
            error={errors.entryTime?.message}
            {...register('entryTime')}
          />

          <Input
            label="Exit Time"
            type="time"
            icon={Clock}
            error={errors.exitTime?.message}
            {...register('exitTime')}
          />

          <Select
            label="Market"
            required
            options={MARKETS}
            error={errors.market?.message}
            {...register('market', { required: 'Market is required' })}
          />

          <Input
            label="Symbol"
            placeholder="e.g. AAPL, BTCUSDT"
            required
            icon={Tag}
            error={errors.symbol?.message}
            {...register('symbol', { required: 'Symbol is required' })}
          />

          <Select
            label="Trade Type (Buy / Sell)"
            required
            options={TRADE_TYPES}
            error={errors.tradeType?.message}
            {...register('tradeType', { required: 'Trade type is required' })}
          />
        </div>
      </Card>

      {/* Section 2: Trade Details */}
      <Card title="2. Trade Details">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Entry Price"
            type="number"
            step="any"
            placeholder="0.00"
            required
            icon={DollarSign}
            error={errors.entryPrice?.message}
            {...register('entryPrice', {
              required: 'Entry price is required',
              min: { value: 0.00001, message: 'Entry Price must be greater than 0' },
            })}
          />

          <Input
            label="Exit Price"
            type="number"
            step="any"
            placeholder="0.00"
            required
            icon={DollarSign}
            error={errors.exitPrice?.message}
            {...register('exitPrice', {
              required: 'Exit price is required',
              min: { value: 0.00001, message: 'Exit Price must be greater than 0' },
            })}
          />

          <Input
            label="Quantity"
            type="number"
            step="any"
            placeholder="e.g. 10"
            required
            error={errors.quantity?.message}
            {...register('quantity', {
              required: 'Quantity is required',
              min: { value: 0.00001, message: 'Quantity must be greater than 0' },
            })}
          />
        </div>
      </Card>

      {/* Section 3: Trade Result (Auto-calculated) */}
      <Card title="3. Trade Result (Auto-calculated)">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
              Estimated Net Profit / Loss
            </span>
            <div className="flex items-center gap-2">
              <Badge status={status} />
              <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Formula: {tradeType === 'Buy' ? '(Exit - Entry) × Quantity' : '(Entry - Exit) × Quantity'}
              </span>
            </div>
          </div>

          <div
            className={`text-2xl font-black font-mono tracking-tight ${
              calculatedPnL > 0
                ? 'text-emerald-600 dark:text-[#22C55E]'
                : calculatedPnL < 0
                ? 'text-rose-600 dark:text-[#EF4444]'
                : 'text-slate-600 dark:text-[#94A3B8]'
            }`}
          >
            {formatCurrency(calculatedPnL, 'USD', true)}
          </div>
        </div>
      </Card>

      {/* Section 4: Trade Notes */}
      <Card title="4. Trade Notes">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Notes (Optional)
          </label>
          <textarea
            rows={4}
            placeholder="Write trade rationale, notes, or execution comments..."
            className="w-full bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] rounded-xl p-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all outline-none focus:ring-2 focus:border-emerald-500/80 focus:ring-emerald-500/30"
            {...register('notes')}
          />
        </div>
      </Card>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={handleResetForm}
          icon={RotateCcw}
          disabled={loading}
        >
          Reset
        </Button>

        <Button
          type="submit"
          variant="primary"
          icon={Save}
          loading={loading}
        >
          {isEdit ? 'Update Trade' : 'Save Trade'}
        </Button>
      </div>
    </form>
  );
};

export default TradeForm;
