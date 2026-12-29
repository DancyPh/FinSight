import cron from 'node-cron'
import { app } from './app.js'
import {syncVN30} from './services/sync.service.js'

app.listen(3000, () => console.log('http://localhost:3000'))

// 3h30' 15 * * 1-5' => 15h30 thứ 2 đến thứ 6
cron.schedule('30 15 * * 1-5', async () => {
    console.log('Start sync VN30 history');
    syncVN30().catch(err => {
        console.error('Sync VN30 history failed:', err);
    });
}, { timezone : 'Asia/Ho_Chi_Minh'});

// 18h thứ 2 đến thứ 6
cron.schedule('0 18 * * 1-5', () => {
  syncVN30().catch(console.error)
}, { timezone: 'Asia/Ho_Chi_Minh' })