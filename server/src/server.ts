import cron from 'node-cron'
import { app } from './app.js'
import {syncVN30} from './services/sync.service.js'

app.listen(3000, () => console.log('http://localhost:3000'))

cron.schedule('30 15 * * 1-5', async () => {
    console.log('Start sync VN30 history');
    syncVN30().catch(err => {
        console.error('Sync VN30 history failed:', err);
    });
}, { timezone : 'Asia/Ho_Chi_Minh'});