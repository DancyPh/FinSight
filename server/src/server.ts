import cron from 'node-cron'
import { app } from './app.js'
import {syncVN30} from './services/sync.service.js'
import 'dotenv/config'

const port = Number(process.env.PORT) || 3000
app.listen(port, () => console.log(`Server chay o cong ${port}`))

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