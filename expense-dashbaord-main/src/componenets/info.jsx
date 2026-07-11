import React from "react";

const Info = ({ title, subTitle }) => {
  return (
    <div className='flex flex-col md:flex-row md:items-center justify-between py-6 border-b border-gray-100 dark:border-slate-800/50 mb-6'>
      <div className='mb-2'>
        <h1 className='text-3xl md:text-4xl font-bold text-black dark:text-gray-250 mb-1.5'>
          {title}
        </h1>
        <span className='text-gray-500 dark:text-gray-400 text-xs md:text-sm'>{subTitle}</span>
      </div>
    </div>
  );
};

export default Info;
