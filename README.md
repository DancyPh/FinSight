## Run docker
docker compose ps
docker compose exec db psql -U finsight -d finsight

## Đọc dữ liệu khớp lệnh (ticks-FPT.csv)

Ví dụ: `2026-12-29T07:29:57.635Z,45.2,100,SELL,342880`

| Cột           | Giá trị                   | Ý nghĩa                                   |
|---            |---                        |---                                        |
| time          | 2026-12-29T07:29:57.635Z  | Giờ máy nhận, UTC (giờ VN = UTC + 7)      |
| price         | 45.2                      | Giá khớp, đơn vị nghìn đồng (45.200 đ)    |
| volume        | 100                       | Khối lượng của lần khớp này               |
| side          | SELL                      | Bên chủ động: BUY = mua, SELL = bán       |
| totalVolume   | 342880                    | Khối lượng cộng dồn từ đầu phiên          |

Số cổ phiếu thật = volume × 10 (cần đối chiếu với bảng giá DNSE để xác nhận).