package id.kawane9.app;

/** Data native v1.3 — disalin dari src/ts/data.ts (sumber situs) agar aplikasi satu tampilan tanpa WebView. */
final class NativeData {
    private NativeData() {}

    // {kategori, Korea, pelafalan, arti}
    static final String[][] KAMUS = {
        {"NODONGBU", "사업장 변경 신청하러 왔어요.", "Saeopjang byeongyeong sincheong-hareo wasseoyo.", "Saya datang untuk mengajukan pindah tempat kerja (Lapor kepindahan)."},
        {"NODONGBU", "구직 등록하고 알선 받고 싶어요.", "Gujik deungnok-hago alseon batgo sipeoyo.", "Saya ingin daftar pencari kerja dan minta rekomendasi tempat kerja."},
        {"NODONGBU", "인도네시아어 통역 상담이 가능할까요?", "Indonesia-eo tongyeok sangdam-i ganeunghalkkayo?", "Apakah tersedia konsultasi penerjemah Bahasa Indonesia?"},
        {"NODONGBU", "회사에서 아직 고용변동신고를 안 했어요.", "Hoesa-eseo ajik goyong-byeondong-singo-reul an haesseoyo.", "Perusahaan lama belum melaporkan pelepasan kerja saya."},
        {"PABRIK", "반장님, 기계에 이상이 생겼습니다. 확인해 주세요.", "Banjangnim, gigye-e isang-i saenggyeotseumnida. Hwaginhae juseyo.", "Pak Mandor, ada kendala pada mesin. Mohon diperiksa."},
        {"PABRIK", "불량품이 나왔는데 어떻게 처리할까요?", "Bullyangpum-i nawatneunde eotteoke cheorihalkkayo?", "Ada produk cacat keluar, bagaimana penanganannya?"},
        {"PABRIK", "오늘 잔업이나 특근이 있습니까?", "Oneul janeop-ina teukgeun-i itseumnikka?", "Apakah hari ini ada lembur atau kerja hari libur?"},
        {"MEDIS", "작업하다가 다쳤습니다. 산재 처리하고 싶어요.", "Jageop-hadaga dachyeotseumnida. Sanjae cheori-hago sipeoyo.", "Saya terluka saat bekerja. Saya ingin memproses klaim Sanjae."},
        {"MEDIS", "의사 선생님, 진단서 한 부 발급해 주세요.", "Uisa seonsaengnim, jindanseo han bu balgeup-hae juseyo.", "Dokter, mohon terbitkan satu lembar surat keterangan diagnosis."},
        {"HARIAN", "체류지 변경신고(주소 이전) 하러 왔습니다.", "Cheryuji byeongyeong-singo hareo watseumnida.", "Saya datang untuk melapor perubahan alamat tempat tinggal."},
        {"HARIAN", "계좌 이체 한도를 해제하고 싶습니다.", "Gyejwa iche hando-reul haeje-hago sipseumnida.", "Saya ingin membuka limit transfer rekening bank."},
        {"HARIAN", "이 음식에 돼지고기나 술이 들어가나요?", "I eumsik-e dwaejigogi-na sur-i deureoganayo?", "Apakah makanan ini mengandung daging babi atau alkohol?"},
        {"HARIAN", "기숙사 난방이나 온수가 잘 안 나옵니다.", "Gisuksa nanbang-ina onsu-ga jal an naomnida.", "Pemanas ruangan atau air panas di asrama/mess kurang berfungsi."},
        {"PABRIK", "급여 명세서에서 공제 내역을 자세히 알고 싶습니다.", "Geubyeo myeongsesseo-eseo gongje naeyeok-eul jasehi algo sipseumnida.", "Saya ingin tahu rincian potongan pada slip gaji secara jelas."},
        {"HARIAN", "해외 송금할 때 필요한 서류가 무엇인가요?", "Haeoe songgeum-hal ttae piryo-han seoryu-ga mueosingayo?", "Dokumen apa saja yang diperlukan saat mengirim uang ke luar negeri?"},
    };

    // {tanggal ISO, nama libur nasional Korea}
    static final String[][] HOLIDAYS = {
        {"2026-12-25", "Hari Natal (성탄절)"},
        {"2027-01-01", "Tahun Baru Masehi (신정)"},
        {"2027-02-06", "Libur Imlek Seollal (설날 연휴)"},
        {"2027-02-07", "Tahun Baru Imlek Seollal (설날)"},
        {"2027-02-08", "Libur Imlek Seollal (설날 연휴)"},
        {"2027-02-09", "Libur Pengganti Imlek Seollal (대체공휴일·설날)"},
        {"2027-03-01", "Hari Pergerakan Kemerdekaan (삼일절)"},
        {"2027-05-01", "Hari Buruh (근로자의 날 / 노동절)"},
        {"2027-05-03", "Libur Pengganti Hari Buruh (대체공휴일)"},
        {"2027-05-05", "Hari Anak (어린이날)"},
        {"2027-05-13", "Hari Kelahiran Buddha (부처님오신날)"},
        {"2027-06-06", "Hari Peringatan Pahlawan / Memorial Day (현충일)"},
        {"2027-07-17", "Hari Konstitusi (제헌절)"},
        {"2027-07-19", "Libur Pengganti Hari Konstitusi (대체공휴일)"},
        {"2027-08-15", "Hari Pembebasan Nasional / Kemerdekaan Korea (광복절)"},
        {"2027-08-16", "Libur Pengganti Hari Pembebasan (대체공휴일)"},
        {"2027-09-14", "Libur Panen Chuseok (추석 연휴)"},
        {"2027-09-15", "Hari Raya Panen Chuseok (추석)"},
        {"2027-09-16", "Libur Panen Chuseok (추석 연휴)"},
        {"2027-10-03", "Hari Pendirian Bangsa / Gaecheonjeol (개천절)"},
        {"2027-10-04", "Libur Pengganti Hari Pendirian Bangsa (대체공휴일)"},
        {"2027-10-09", "Hari Hangeul (한글날)"},
        {"2027-10-11", "Libur Pengganti Hari Hangeul (대체공휴일)"},
        {"2027-12-25", "Hari Natal (성탄절)"},
        {"2027-12-27", "Libur Pengganti Hari Natal (대체공휴일)"},
    };

    static final String[] DOC_CHECKLIST = {
        "Paspor asli aktif & fotokopi halaman biodata",
        "Kartu ARC (외국인등록증) depan & belakang",
        "Nomor HP aktif di Korea (untuk SMS alokasi/panggilan Nodongbu)",
        "Bukti alasan keluar/sengketa: slip gaji, mutasi rekening, foto mess, atau surat dokter (진단서)",
        "Surat keterangan pelaporan keluar kerja (고용변동신고) / status di EPS & Work24",
        "Bukti lapor alamat baru (체류지 변경신고) maks. 14 hari saat pindah tempat tinggal",
    };
}
