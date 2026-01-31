import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { joinQueueSchema } from '@/utils/validation';
import { queueService } from '@/services/queueService';
import { useQueue } from '@/context/QueueContext';
import PublicLayout from '@/layouts/PublicLayout';
import FormInput from '@/components/FormInput';
import LoadingSpinner from '@/components/LoadingSpinner';

const JoinQueuePage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addToQueue } = useQueue();
  const [timeslots, setTimeslots] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadTimeslots = async () => {
      try {
        const res = await queueService.getAvailableTimeslots();
        if (!mounted) return;
        setTimeslots(res.slots || []);
      } catch (err) {
        // ignore errors
      }
    };
    loadTimeslots();
    return () => { mounted = false; };
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(joinQueueSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await queueService.joinQueue(data);
      addToQueue(response.ticket);
      toast.success('Successfully joined the queue!');
      navigate(`/status/${response.ticket.id}`);
    } catch (error) {
      toast.error('Failed to join queue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto">
        <div className="card-purple">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-2">
              Book a Repair — Fast & Trusted
            </h2>
            <p className="text-gray-600">
              Select appliance, describe the issue and choose a convenient timeslot. Technician arrives on time.
            </p>
            <div className="flex items-center justify-center gap-4 mt-4 text-sm text-gray-700">
              <div className="flex items-center gap-2"><span className="text-indigo-600 font-bold">1</span> Choose Appliance</div>
              <div className="flex items-center gap-2"><span className="text-indigo-600 font-bold">2</span> Pick Time</div>
              <div className="flex items-center gap-2"><span className="text-indigo-600 font-bold">3</span> Get Confirmed</div>
            </div>
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormInput
              label="Full Name"
              type="text"
              placeholder="Enter your full name"
              {...register('name')}
              error={errors.name?.message}
            />

            <FormInput
              label="Phone Number"
              type="tel"
              placeholder="Enter 10-digit phone number"
              {...register('phone')}
              error={errors.phone?.message}
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Appliance</label>
              <select
                className="w-full border px-3 py-2 rounded"
                {...register('appliance')}
              >
                <option value="">Select appliance</option>
                <option value="Washing Machine">Washing Machine</option>
                <option value="Refrigerator">Refrigerator</option>
                <option value="Air Conditioner">Air Conditioner</option>
                <option value="Microwave">Microwave</option>
                <option value="Dishwasher">Dishwasher</option>
                <option value="Other">Other</option>
              </select>
              <p className="text-sm text-red-500">{errors.appliance?.message}</p>
            </div>

            <FormInput
              label="Issue Description"
              type="text"
              placeholder="Briefly describe the problem"
              {...register('issue')}
              error={errors.issue?.message}
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Time Slot</label>
              <select className="w-full border px-3 py-2 rounded" {...register('timeslot')}>
                <option value="">Select preferred slot</option>
                {timeslots && timeslots.length > 0 ? (
                  timeslots.map(s => (
                    <option key={s.slot} value={s.slot} disabled={s.full}>
                      {s.slot}{s.full ? ' (Full)' : ` — ${s.available} slots`}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Morning (8am-11am)">Morning (8am-11am)</option>
                    <option value="Midday (11am-2pm)">Midday (11am-2pm)</option>
                    <option value="Afternoon (2pm-5pm)">Afternoon (2pm-5pm)</option>
                    <option value="Evening (5pm-8pm)">Evening (5pm-8pm)</option>
                  </>
                )}
              </select>
              <p className="text-sm text-red-500">{errors.timeslot?.message}</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center text-lg"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  🔄 Booking...
                </>
              ) : (
                'Book Repair'
              )}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-gray-600">
              Already have a booking?{' '}
              <button
                onClick={() => {
                  const bookingId = prompt('Enter your booking ID:');
                  if (bookingId) navigate(`/status/${bookingId}`);
                }}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Check Status
              </button>
            </p>
            <p className="text-xs text-gray-500">
              <button
                onClick={() => navigate('/admin/login')}
                className="text-gray-500 hover:text-gray-700 underline"
              >
                Admin Login
              </button>
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default JoinQueuePage;