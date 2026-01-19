import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import './index.css';
import './wdyr';

const container = document.getElementById('app');
if (!container) {
	throw new Error('Failed to find the root element');
}

const root = createRoot(container);

root.render(<RouterProvider router={router} />);

// 注册 Service Worker
// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', () => {
//     // 这里的路径要与你 webpack 输出的 sw 文件名一致
//     navigator.serviceWorker.register('/service-worker.js').then(registration => {
//       console.log('SW registered: ', registration);
//     }).catch(registrationError => {
//       console.log('SW registration failed: ', registrationError);
//     });
//   });
// }
