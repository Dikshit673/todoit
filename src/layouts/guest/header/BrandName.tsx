import { AppBrandIcon } from '@/assets/icons';

const BrandName = () => {
  return (
    <div className='flex items-center gap-2 font-bold'>
      <AppBrandIcon className='size-6' />
      <h1 className='text-lg'>To Do</h1>
    </div>
  );
};

export default BrandName;
