
import {vn} from 'vnstock-js'
import {syncHistory} from './price.service.js'

// lay du lieu lich su cua cac co phieu trong VN30
export async function syncVN30(){
    // tao danh sach cac co phieu trong VN30
    const list = await vn.symbols({group: 'VN30'});
    // check fail
    const failed: string[] = [];
    // lay danh sach co phieu 
    for (const {symbol} of list) {
        try {
            await syncHistory(symbol);
            console.log(`Sync history for ${symbol} done`);
        } catch (err) {
            console.error(`Sync history for ${symbol} failed:`, err);
            failed.push(symbol);
        }
        // setimeout tranh bi loi 429
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(`Xong ${list.length - failed.length}/${list.length}`)

}