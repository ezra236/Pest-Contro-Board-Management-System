import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';
import { useRenewals, Renewal } from '@/hooks/useRenewals';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  renewalData: Renewal | null;
  onSuccess?: () => void;
}

interface FormData {
  receipt_no: string;
  licence_fees_paid: string;
  dated: string;
}

export function PaymentModal({ isOpen, onClose, renewalData, onSuccess }: PaymentModalProps) {
  const { updateRenewal } = useRenewals();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    receipt_no: '',
    licence_fees_paid: '',
    dated: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewalData) return;

    try {
      setIsSubmitting(true);

      // Show confirmation dialog
      const confirmed = await Notification.confirm(
        'Process Renewal',
        'Are you sure you want to process this renewal? This action cannot be undone.'
      );

      if (confirmed) {
        await updateRenewal(renewalData.id, {
          receipt_no: formData.receipt_no,
          licence_fees_paid: parseFloat(formData.licence_fees_paid),
          dated: formData.dated,
          status: 'Active',
          expiry: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
        });

        Notification.success(
          'Renewal Processed Successfully',
          'The license has been renewed and payment recorded.'
        );

        // Reset form
        setFormData({
          receipt_no: '',
          licence_fees_paid: '',
          dated: new Date().toISOString().split('T')[0]
        });

        // Call success callback if provided
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      console.error('Payment processing failed:', error);
      Notification.error(
        'Payment Processing Failed',
        'There was an error processing the payment. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Process License Renewal"
      size="lg"
    >
      {renewalData ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Product Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500">Product Name</label>
                <p className="text-sm font-medium">{renewalData.trade_name}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500">License No</label>
                <p className="text-sm font-medium">{renewalData.licence_no}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500">Current Status</label>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                  ${renewalData.status === 'Active' ? 'bg-green-100 text-green-800' : 
                    renewalData.status === 'Expired' ? 'bg-red-100 text-red-800' : 
                    'bg-yellow-100 text-yellow-800'}`}>
                  {renewalData.status}
                </span>
              </div>
              <div>
                <label className="block text-xs text-gray-500">Expiry Date</label>
                <p className="text-sm font-medium">
                  {new Date(renewalData.expiry).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Receipt Number *
              </label>
              <Input
                type="text"
                required
                value={formData.receipt_no}
                onChange={(e) => setFormData((prev) => ({ ...prev, receipt_no: e.target.value }))}
                placeholder="Enter receipt number"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                License Fees (KES) *
              </label>
              <Input
                type="number"
                required
                min="0"
                value={formData.licence_fees_paid}
                onChange={(e) => setFormData((prev) => ({ ...prev, licence_fees_paid: e.target.value }))}
                placeholder="Enter license fees"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Date *
              </label>
              <Input
                type="date"
                required
                value={formData.dated}
                onChange={(e) => setFormData((prev) => ({ ...prev, dated: e.target.value }))}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-pcpb-green hover:bg-emerald-600"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Processing...' : 'Process Renewal'}
            </Button>
          </div>
        </form>
      ) : (
        <div className="text-center py-6 text-gray-500">
          No renewal data available
        </div>
      )}
    </Modal>
  );
} 