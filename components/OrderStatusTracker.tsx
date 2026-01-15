
import React from 'react';
import { OrderStatus } from '../types';

interface OrderStatusTrackerProps {
  status: OrderStatus;
}

const OrderStatusTracker: React.FC<OrderStatusTrackerProps> = ({ status }) => {
  const steps: OrderStatus[] = ['Placed', 'Processing', 'Printing', 'Shipped', 'Delivered'];
  const currentStepIdx = steps.indexOf(status);

  return (
    <div className="py-8">
      <div className="relative flex justify-between items-center w-full">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 -z-10"></div>
        <div 
          className="absolute top-1/2 left-0 h-1 bg-indigo-600 -translate-y-1/2 -z-10 transition-all duration-1000"
          style={{ width: `${(currentStepIdx / (steps.length - 1)) * 100}%` }}
        ></div>
        {steps.map((step, idx) => (
          <div key={step} className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-colors duration-500 ${
              idx <= currentStepIdx ? 'bg-indigo-600 border-indigo-100 text-white' : 'bg-white border-gray-100 text-gray-300'
            }`}>
              <i className={`fas ${idx < currentStepIdx ? 'fa-check text-xs' : 'fa-circle text-[6px]'}`}></i>
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider mt-2 ${
              idx <= currentStepIdx ? 'text-indigo-600' : 'text-gray-400'
            }`}>
              {step}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderStatusTracker;
