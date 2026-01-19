import { useState, type FC } from 'react';
import { useTimeout } from '@market/hooks';

const Home: FC = () => {
  const [count, setCount] = useState(0);
  useTimeout(() => {
    console.log('Executed after delay');
    setCount((c) => c + 1);
  }, 2000);

  return (
    <div>
      <h2 className="text-blue-600">Home</h2>
      <p className="text-white">Count: {count}</p>
    </div>
  );
};

export default Home;
