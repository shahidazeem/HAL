import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiX, FiCalendar, FiClock, FiDollarSign, FiMessageSquare } from 'react-icons/fi'
import toast from 'react-hot-toast'

const BookConsultationModal = ({ lawyer, onClose }) => {
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm()

  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ]

  const onSubmit = async (data) => {
    try {
      // TODO: Implement book consultation API call
      const consultationData = {
        ...data,
        lawyerId: lawyer?._id,
        date: selectedDate,
        time: selectedTime
      }
      console.log('Book consultation data:', consultationData)
      toast.success('Consultation booked successfully!')
      onClose()
    } catch (error) {
      toast.error('Failed to book consultation')
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          <div className="absolute top-0 right-0 pt-4 pr-4">
            <button
              type="button"
              className="bg-white rounded-md text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={onClose}
            >
              <FiX className="h-6 w-6" />
            </button>
          </div>

          <div className="sm:flex sm:items-start">
            <div className="w-full">
              <div className="mb-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Book Consultation with {lawyer?.userId?.name}
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Schedule a consultation to discuss your legal matter.
                </p>
                
                {/* Pricing Info */}
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <FiDollarSign className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-lg font-semibold text-blue-900">
                      ${lawyer?.fees?.consultationFee || 'N/A'} per consultation
                    </span>
                  </div>
                  <p className="text-sm text-blue-700 mt-1">
                    Duration: 30 minutes | Mode: Video call or in-person
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Date Selection */}
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                    Preferred Date
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiCalendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Time Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Time
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setSelectedTime(time)}
                        className={`p-2 text-sm border rounded-md transition-colors ${
                          selectedTime === time
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                  {!selectedTime && (
                    <p className="mt-2 text-sm text-red-600">Please select a time slot</p>
                  )}
                </div>

                {/* Consultation Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Consultation Type
                  </label>
                  <div className="mt-2 space-y-2">
                    <label className="flex items-center">
                      <input
                        {...register('consultationType', { required: 'Please select consultation type' })}
                        type="radio"
                        value="video"
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Video Call</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        {...register('consultationType')}
                        type="radio"
                        value="in-person"
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">In-Person (at lawyer's office)</span>
                    </label>
                  </div>
                  {errors.consultationType && (
                    <p className="mt-2 text-sm text-red-600">{errors.consultationType.message}</p>
                  )}
                </div>

                {/* Case Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Brief Description of Your Legal Matter
                  </label>
                  <div className="mt-1">
                    <textarea
                      {...register('description', { 
                        required: 'Please provide a brief description',
                        minLength: {
                          value: 20,
                          message: 'Description must be at least 20 characters'
                        }
                      })}
                      rows={3}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Briefly describe your legal issue so the lawyer can prepare for the consultation..."
                    />
                  </div>
                  {errors.description && (
                    <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>
                  )}
                </div>

                {/* Urgency Level */}
                <div>
                  <label htmlFor="urgency" className="block text-sm font-medium text-gray-700">
                    Urgency Level
                  </label>
                  <select
                    {...register('urgency', { required: 'Please select urgency level' })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select urgency level</option>
                    <option value="low">Low - General advice needed</option>
                    <option value="medium">Medium - Important but not urgent</option>
                    <option value="high">High - Urgent matter</option>
                    <option value="critical">Critical - Emergency situation</option>
                  </select>
                  {errors.urgency && (
                    <p className="mt-2 text-sm text-red-600">{errors.urgency.message}</p>
                  )}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !selectedDate || !selectedTime}
                    className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Booking...' : 'Book Consultation'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookConsultationModal




