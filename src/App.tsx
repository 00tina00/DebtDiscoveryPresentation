import { useEffect, useState } from 'react'

type SlideProps = { active: boolean }

const debtGroups = [
  { title: 'هویت و منشأ', items: ['شناسه بدهی / قرارداد', 'شناسه اعتبار', 'کد رهگیری', 'نوع محصول: BNPL / C-Credit', 'خرید', 'تأمین‌کننده مالی'] },
  { title: 'اجزای مالی', items: ['اصل بدهی / Original Principal', 'سود / Interest', 'کارمزد / Fee', 'جریمه / Penalty', 'کل بدهی / Total Payable'] },
  { title: 'مانده و زمان', items: ['پرداخت‌شده / Paid Amount', 'مانده بدهی / Outstanding Balance', 'تاریخ ایجاد قرارداد', 'دوره بازپرداخت'] },
  { title: 'شرایط و وضعیت', items: ['وضعیت بدهی', 'وضعیت معوق / Delinquency', 'تعداد اقساط', 'روش بازپرداخت', 'نرخ جریمه / مهلت تنفس', 'بازگشت وجه'] },
]

const installmentGroups = [
  { title: 'هویت و ترتیب', items: ['شناسه قسط', 'قرارداد / بدهی والد', 'شماره / جایگاه قسط'] },
  { title: 'زمان', items: ['تاریخ سررسید', 'تاریخ پرداخت', 'روزهای گذشته از سررسید'] },
  { title: 'مبلغ', items: ['مبلغ اصل', 'مبلغ کارمزد', 'مبلغ جریمه', 'مبلغ پرداخت‌شده', 'مبلغ باقی‌مانده', 'مبلغ پرداخت جزئی'] },
  { title: 'پرداخت و وصول', items: ['وضعیت پرداخت', 'روش پرداخت', 'منبع پرداخت: کاربر / سیستم', 'تاریخچه پرداخت', 'نوع مهلت تنفس: نرم / سخت', 'مهلت تنفس', 'واجد شرایط اقدام اجرایی'] },
]

const productPaths = [
  ['تاریخ سررسید', 'بدانم چه زمانی باید پرداخت کنم', 'کمک به برنامه‌ریزی بازپرداخت', 'تقویم، یادآوری و پرداخت‌های پیش‌رو'],
  ['مانده بدهی', 'بدانم چقدر بدهکارم', 'شفاف‌سازی تعهدات مالی', 'خلاصه بدهی، پیشرفت و ریز مبالغ'],
  ['مبلغ پرداخت‌شده', 'بدانم پرداخت من چه اثری داشته', 'قابل‌فهم کردن نتیجه پرداخت', 'تاریخچه پرداخت و مانده بدهی'],
  ['پرداخت جزئی', 'بتوانم با موجودی کمتر پرداخت کنم', 'انعطاف در بازپرداخت', 'مبلغ دلخواه و پرداخت جزئی'],
  ['جریمه', 'بدانم چرا بدهی افزایش یافته', 'قابل‌فهم کردن هزینه تأخیر', 'ریز جریمه و توضیح علت'],
  ['وضعیت بدهی', 'بدانم کدام بدهی نیاز به اقدام دارد', 'اولویت‌بندی تعهدات', 'وضعیت، فیلتر و اقدام پیشنهادی'],
  ['چند قرارداد', 'بدهی‌ها را یکجا مدیریت کنم', 'یکپارچه‌سازی تجربه', 'نمای یکپارچه و پرداخت تجمیعی'],
  ['نوع اعتبار', 'اثر پرداخت بر اعتبارم را بدانم', 'قابل‌پیش‌بینی کردن اعتبار قابل استفاده', 'جزئیات بازیابی اعتبار'],
  ['بازگشت وجه', 'بدانم بدهی‌ام پس از برگشت خرید چه تغییری می‌کند', 'شفاف‌سازی اصلاحات مالی', 'رهگیری بازگشت وجه و جزئیات به‌روزشده'],
]

const derived = [
  ['تعداد اقساط پرداخت‌نشده', 'نمایش پیشرفت بازپرداخت'],
  ['تعداد اقساط معوق', 'هشدار و مدیریت بدهی'],
  ['نزدیک‌ترین سررسید', 'پرداخت بعدی'],
  ['مجموع تعهدات ۳۰ روز آینده', 'پیش‌بینی فشار بازپرداخت'],
  ['درصد پیشرفت تسویه', 'شاخص پیشرفت'],
  ['تعداد روزهای تأخیر (DPD)', 'تشخیص شدت تأخیر'],
  ['مبلغ لازم برای رفع معوقی', 'اقدام مستقیم برای خروج از معوقی'],
  ['مجموع بدهی کاربر در تمام محصولات', 'نمای یکپارچه بدهی'],
  ['مبلغ قابل پرداخت برای تسویه کامل', 'بازپرداخت زودهنگام'],
  ['اثر بازپرداخت روی اعتبار قابل استفاده', 'شفاف‌سازی اعتبار ریوالو و غیرریوالو'],
]

function Arrow({ flip = false }: { flip?: boolean }) {
  return <svg viewBox="0 0 24 24" className={flip ? 'rotate-180' : ''} aria-hidden="true"><path d="M19 12H5m5-5-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function Frame({ active, eyebrow, title, subtitle, children }: SlideProps & { eyebrow: string; title: string; subtitle: string; children: React.ReactNode }) {
  return <section className={`slide-frame ${active ? 'is-active' : ''}`} dir="rtl">
    <header className="slide-header"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p className="subtitle">{subtitle}</p></header>
    <div className="slide-content">{children}</div>
  </section>
}

function Intro({ active }: SlideProps) {
  return <section className={`slide-frame intro ${active ? 'is-active' : ''}`} dir="rtl">
    <div className="orb orb-one" /><div className="orb orb-two" />
    <div className="intro-grid">
      <div>
        <p className="eyebrow light">کشف محصول · اکوسیستم اعتباری دیجی‌پی</p>
        <h1>کشف ویژگی‌های<br /><span>بدهی و اقساط</span></h1>
        <p className="intro-copy">ساخت یک زبان مشترک برای تعهد مالی، برنامه بازپرداخت و تجربه‌ای که میان این دو شکل می‌گیرد.</p>
      </div>
      <div className="intro-visual">
        <div className="contract-card"><span className="micro">بدهی / قرارداد</span><strong>یک تعهد مالی</strong><div className="amount-line"><span>مانده بدهی</span><i /></div><div className="contract-meta"><span>هویت</span><span>شرایط</span><span>وضعیت</span></div></div>
        <div className="installment-stack">{[1, 2, 3].map(n => <div className="mini-card" key={n}><b>۰{n}</b><span>قسط</span><i className={n === 1 ? 'paid' : ''} /></div>)}</div>
        <div className="relation-label">یک قرارداد · چند قسط</div>
      </div>
    </div>
    <div className="intro-footer"><span style={{ display: 'inline-block', direction: 'ltr', textAlign: 'left' }}><strong>Digipay</strong><br />Product design discovery<br />Tina khalaj</span></div>
  </section>
}

function Context({ active }: SlideProps) {
  return <Frame active={active} eyebrow="۰۱ · صورت‌بندی مسئله" title="کشف در دو سطح متفاوت از واقعیت مالی جریان دارد" subtitle="بدهی، تعهد کلی را توصیف می‌کند؛ قسط، هر واحد زمان‌بندی‌شده برای بازپرداخت آن را.">
    <div className="entity-compare" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <article className="entity debt"><div className="entity-number">۰۱</div><span className="entity-tag">سطح قرارداد</span><h3>بدهی</h3><p>کل تعهد مالی: از کجا ایجاد شده، از چه اجزایی ساخته شده، چه مقدار از آن باقی مانده و چه شرایطی دارد.</p><div className="entity-pills"><span>هویت</span><span>اجزای مبلغ</span><span>مانده</span><span>شرایط</span></div></article>
      <article className="entity installment"><div className="entity-number">۰۲</div><span className="entity-tag">سطح برنامه بازپرداخت</span><h3>قسط</h3><p>یک پرداخت جایگاه‌دار در بدهی والد: چه زمانی سررسید می‌شود، چقدر پرداخت شده و آیا نیازمند اقدام است.</p><div className="entity-pills"><span>ترتیب</span><span>سررسید</span><span>پرداخت</span><span>وصول</span></div></article>
    </div>
    <div className="takeaway"><span>تمایز کلیدی</span><strong>وضعیت یک قسط می‌تواند تغییر کند، بدون آن‌که هویت بدهی والد تغییر کند.</strong></div>
  </Frame>
}

const outOfSystemAttributes = [
  ['Debt Reason Code', 'بازگشت وجه تکراری / برداشت تکراری / اعتبار دستی / خطای پرداخت وام'],
  ['Originating Transaction ID', 'ارتباط با تراکنش اصلی'],
  ['Duplicate Transaction ID', 'شناسایی تراکنش اضافه یا اشتباه'],
  ['Created By', 'اپراتور ایجادکننده بدهی'],
  ['Verified By', 'فرد تأییدکننده بدهی'],
  ['Claimed Amount', 'مبلغ ادعایی اولیه'],
  ['Verified Amount', 'مبلغ تأییدشده و قابل مطالبه'],
  ['Additional Charges', 'هزینه یا سود احتمالی، در صورت وجود مبنای معتبر'],
  ['Supporting Evidence', 'اسناد تراکنش، گزارش PSP، رسید و مدارک'],
  ['Debt Creation Date', 'تاریخ ثبت بدهی'],
  ['Incident Date', 'تاریخ وقوع خطا'],
  ['Recovery Due Date', 'مهلت پرداخت، در صورت تعیین'],
  ['Payment Channels', 'روش‌های مجاز برای بازپرداخت'],
  ['Dispute Status', 'وضعیت اعتراض یا اختلاف'],
  ['Recovery Status', 'وضعیت پیگیری و وصول'],
  ['Custom Attributes', 'ویژگی‌های اختصاصی پرونده'],
]

function DebtTypes({ active }: SlideProps) {
  const [selected, setSelected] = useState(0)
  return <Frame active={active} eyebrow="۰۲ · دو دسته بدهی" title="ویژگی‌های بدهی در دو دسته تعریف شده‌اند" subtitle="بدهی‌های مرتبط با اعتبار و بدهی‌های خارج از سیستم، مجموعه ویژگی‌های جداگانه‌ای دارند.">
    <div className="debt-types">
      <aside className="type-panel">
        <article className="type-card">
          <span>دسته ۱</span>
          <h3>مرتبط با اعتبار</h3>
          <b>۲۱</b>
          <p>ویژگی</p>
          <small>جزئیات در صفحه بعد</small>
        </article>
        <article className="type-card is-focus">
          <span>دسته ۲</span>
          <h3>خارج از سیستم</h3>
          <b>۱۶</b>
          <p>ویژگی</p>
          <small>جزئیات در همین صفحه</small>
        </article>
      </aside>
      <div className="oos-grid">
        {outOfSystemAttributes.map(([name, use], i) => (
          <button key={name} className={i === selected ? 'selected' : ''} onClick={() => setSelected(i)} onMouseEnter={() => setSelected(i)}>
            <span>{String(i + 1).padStart(2, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d])}</span>
            <strong dir="ltr">{name}</strong>
            <p>{use}</p>
          </button>
        ))}
      </div>
    </div>
  </Frame>
}

function Attributes({ active }: SlideProps) {
  const [entity, setEntity] = useState<'debt' | 'installment'>('debt')
  const groups = entity === 'debt' ? debtGroups : installmentGroups
  return <Frame active={active} eyebrow="۰۳ · معماری ویژگی‌ها" title="ویژگی‌ها باید بر اساس نقشی که دارند گروه‌بندی شوند" subtitle="با تغییر سطح، ویژگی‌های بدهی و قسط را جداگانه ببینید؛ بدون آن‌که مرز قرارداد و برنامه بازپرداخت از بین برود.">
    <div className="segmented"><button className={entity === 'debt' ? 'selected' : ''} onClick={() => setEntity('debt')}>ویژگی‌های بدهی <span>۲۱</span></button><button className={entity === 'installment' ? 'selected' : ''} onClick={() => setEntity('installment')}>ویژگی‌های قسط <span>۱۹</span></button></div>
    <div className="attribute-grid">{groups.map((group, i) => <article key={group.title} style={{ '--delay': `${i * 60}ms` } as React.CSSProperties}><div className="group-index">۰{i + 1}</div><h3>{group.title}</h3><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></article>)}</div>
  </Frame>
}

function Classifications({ active }: SlideProps) {
  const lenses = [['۰۱', 'منشأ بدهی', 'تعهد از کجا شکل گرفته است؟'], ['۰۲', 'وضعیت زمانی', 'تعهد در چه نقطه‌ای از زمان قرار دارد؟'], ['۰۳', 'وضعیت پرداخت', 'چه مقدار از تعهد تسویه شده است؟'], ['۰۴', 'ماهیت مبلغ', 'مبلغ بدهی از چه اجزایی تشکیل شده است؟'], ['۰۵', 'ساختار بازپرداخت', 'پرداخت تعهد چگونه انجام می‌شود؟']]
  return <Frame active={active} eyebrow="۰۴ · طبقه‌بندی" title="بدهی فقط یک دسته‌بندی ندارد" subtitle="پژوهش هر بدهی را از پنج زاویه مستقل بررسی می‌کند؛ ترکیب این زاویه‌ها توصیف قابل‌استفاده‌ای از بدهی می‌سازد.">
    <div className="lens-stage"><div className="lens-center"><span>بدهی</span><strong>یک تعهد</strong><small>پنج زاویه طبقه‌بندی</small></div><div className="lens-list">{lenses.map(([n, title, desc]) => <article key={n}><b>{n}</b><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div></div>
  </Frame>
}

function Status({ active }: SlideProps) {
  const columns = [['وضعیت پرداخت', ['پرداخت‌نشده', 'بخشی پرداخت‌شده', 'تسویه‌شده']], ['وضعیت جریمه', ['بدون جریمه', 'دارای جریمه', 'بخشودگی']], ['وضعیت سررسید', ['جاری', 'سررسیدشده', 'معوق']], ['وضعیت وصول', ['عادی', 'در حال پیگیری', 'ارجاع‌شده به وصول']]]
  return <Frame active={active} eyebrow="۰۵ · مدل وضعیت" title="وضعیت بدهی یک برچسب نیست؛ چهار بُعد مستقل است" subtitle="پرداخت، جریمه، زمان و وصول هرکدام به یک پرسش عملیاتی متفاوت پاسخ می‌دهند.">
    <div className="status-matrix">{columns.map(([title, values], col) => <article key={title as string}><header><span>۰{col + 1}</span><h3>{title as string}</h3></header><div>{(values as string[]).map((v, i) => <p key={v} className={i === 1 ? 'active-status' : ''}><i />{v}</p>)}</div></article>)}</div>
    <div className="status-equation"><span>وضعیت جاری</span><b>=</b><em>پرداخت</em><b>+</b><em>جریمه</em><b>+</b><em>سررسید</em><b>+</b><em>وصول</em></div>
  </Frame>
}

function Scope({ active }: SlideProps) {
  const cases = [['ثروت', 'بدهی اعتبار مازاد دریافت‌شده از کیف ثروت', 'کاربر ۵۰٪ اعتبار بیشتر دریافت می‌کند و ممکن است این مقدار را نکول کند.'], ['وصول بدهی', 'بدهی‌های حقوقی', 'مخارجی که در فرایند دادگاهی کردن کاربر ایجاد می‌شود.'], ['عملیات فنی', 'بازگشت وجه تکراری', 'ممکن است برای یک خرید، بازگشت وجه دو بار ثبت شود.'], ['عملیات', 'سایر', 'وام بایگانی شده اما کیف پول کاربر بدون ساخت قسط شارژ شده است.'], ['حقوقی', 'جریمه‌های پس از تسویه با بانک', 'پس از ۲۸۰ روز، دیجی‌پی با بانک تسویه و جریمه‌های بعدی را محاسبه می‌کند.'], ['عملیات فنی', 'برداشت تکراری', 'ممکن است ارائه‌دهنده خدمات پرداخت و عملیات فنی هر دو برداشت را تکرار یا جبران کنند.']]
  return <Frame active={active} eyebrow="۰۶ · گستره مسئله" title="بدهی فقط حاصل استفاده از وام و اعتبار نیست" subtitle="نمونه‌های مستندشده از مرز محصول، عملیات، حقوقی و خطاهای فنی عبور می‌کنند.">
    <div className="case-grid">{cases.map(([line, title, desc], i) => <article key={title} className={i > 2 ? 'muted-case' : ''}><span>{line}</span><h3>{title}</h3><p>{desc}</p><div className="case-arrow"><Arrow /></div></article>)}</div>
    <div className="takeaway"><span>پیام محصولی</span><strong>ایجاد بدهی علاوه بر برنامه بازپرداخت، به رهگیری منشأ، مدرک، تأیید و ویژگی‌های اختصاصی نیاز دارد.</strong></div>
  </Frame>
}

function ProductValue({ active }: SlideProps) {
  const [selected, setSelected] = useState(0)
  const [attribute, need, opportunity, feature] = productPaths[selected]
  return <Frame active={active} eyebrow="۰۷ · ارزش محصولی" title="اتصال ویژگی‌ها به قابلیت‌های محصولی" subtitle="یک ویژگی را انتخاب کنید تا مسیر مستندشده از نیاز کاربر تا قابلیت احتمالی محصول را ببینید.">
    <div className="feature-explorer">
      <div className="attribute-rail">{productPaths.map((item, i) => <button key={item[0]} className={i === selected ? 'selected' : ''} onClick={() => setSelected(i)}><span>۰{i + 1}</span>{item[0]}</button>)}</div>
      <div className="value-chain"><div className="chain-card"><span>ویژگی</span><strong>{attribute}</strong></div><div className="chain-arrow"><Arrow /></div><div className="chain-card"><span>نیاز کاربر</span><strong>{need}</strong></div><div className="chain-arrow"><Arrow /></div><div className="chain-card"><span>فرصت</span><strong>{opportunity}</strong></div><div className="chain-arrow"><Arrow /></div><div className="chain-card result"><span>قابلیت احتمالی</span><strong>{feature}</strong></div></div>
    </div>
  </Frame>
}

function Derived({ active }: SlideProps) {
  return <Frame active={active} eyebrow="۰۸ · اطلاعات مشتق‌شده" title="ویژگی‌های ارزشمند برای تجربه کاربری" subtitle="ترکیب ویژگی‌های contract و بدهی، پاسخ پرسش های کاربر را می‌سازد.">
    <div className="derived-layout"><div className="derived-table">{derived.map(([attr, use], i) => <div key={attr}><span>۰{i + 1}</span><strong>{attr}</strong><i /><p>{use}</p></div>)}</div><aside><span>از رکورد تا راهنمایی</span><h3>مشاهده</h3><p>مبالغ، تاریخ‌ها، وضعیت و علت</p><b>↓</b><h3>محاسبه</h3><p>پیشرفت، فوریت، فشار بازپرداخت و اثر بر اعتبار</p><b>↓</b><h3>اقدام</h3><p>توضیح، هشدار، اولویت‌بندی و امکان بازپرداخت جزئی</p></aside></div>
  </Frame>
}

function Operations({ active }: SlideProps) {
  const steps = [['شناسایی رخداد', 'تشخیص پرداخت اضافه یا واریز اشتباه'], ['ایجاد پیش‌نویس بدهی', 'ساخت بدهی با اطلاعات اولیه محدود'], ['افزودن مدرک و ویژگی‌ها', 'تکمیل مبلغ، منشأ، مدارک و مشخصات'], ['بررسی و تأیید', 'بررسی واقعی‌بودن بدهی، مبلغ و مبنای مطالبه'], ['فعال‌سازی و اطلاع‌رسانی', 'فعال‌شدن بدهی و اطلاع‌رسانی به کاربر'], ['پرداخت / وصول', 'دریافت از اپ، لینک پرداخت یا حواله بانکی'], ['تطبیق پرداخت', 'تطبیق پرداخت با بدهی و مبلغ وصول‌شده'], ['به‌روزرسانی / بستن', 'به‌روزرسانی مانده یا تسویه کامل بدهی']]
  return <Frame active={active} eyebrow="۰۹ · طراحی خدمت" title="مدل ویژگی‌ها، یک چرخه عمر قابل‌ردیابی می‌سازد" subtitle="جریان عملیاتی مستندشده، بدهی را از شناسایی رخداد تا تطبیق و بستن پرونده همراهی می‌کند.">
    <div className="ops-flow ops-sequence">{steps.map(([title, desc], i) => <article key={title}><span>{['۰۱', '۰۲', '۰۳', '۰۴', '۰۵', '۰۶', '۰۷', '۰۸'][i]}</span><div><h3>{title}</h3><p>{desc}</p></div>{i < steps.length - 1 && <i />}</article>)}</div>
  </Frame>
}

function Questions({ active }: SlideProps) {
  const questions = ['آیا کاربران تفاوت بدهی کل، قسط جاری، مانده و جریمه را درک می‌کنند؟', 'آیا کاربران اقساط و بدهی‌های خود را پیدا می‌کنند؟', 'چرا بعضی کاربران کامل، بعضی جزئی و بعضی دیر پرداخت می‌کنند؟', 'در چه مرحله‌ای پرداخت ناموفق می‌شود؟', 'اولویت پرداخت بدهی برای کاربران چطور تعیین می‌شود؟', 'کاربرانی که چند نوع بدهی دارند چطور آن‌ها را مدیریت می‌کنند؟']
  return <Frame active={active} eyebrow="۱۰ · ادامه مسیر کشف" title="مدل جدید، پرسش‌های پژوهش را دقیق‌تر می‌کند" subtitle="برد پژوهش با شش پرسش درباره درک، رفتار پرداخت، شکست و اولویت‌بندی به پایان می‌رسد.">
    <div className="question-grid">{questions.map((q, i) => <article key={q}><span>۰{i + 1}</span><p>{q}</p></article>)}</div>
    <div className="closing-strip"><div><span>زیربنا</span><b>بدهی را از قسط جدا کنیم.</b></div><div><span>تجربه</span><b>ویژگی را به درک تبدیل کنیم.</b></div><div><span>عملیات</span><b>هر بدهی را قابل‌ردیابی نگه داریم.</b></div></div>
  </Frame>
}

const slides = [Intro, Context, DebtTypes, Attributes, Classifications, Status, Scope, ProductValue, Derived, Operations, Questions]
const numbers = ['۰۱', '۰۲', '۰۳', '۰۴', '۰۵', '۰۶', '۰۷', '۰۸', '۰۹', '۱۰', '۱۱']

export default function App() {
  const [current, setCurrent] = useState(0)
  const go = (next: number) => setCurrent(Math.max(0, Math.min(slides.length - 1, next)))
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === ' ') go(current + 1)
      if (event.key === 'ArrowLeft') go(current - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current])
  const Current = slides[current]
  return <main className="presentation-shell"><div className="deck"><Current active /></div><nav className="deck-nav" aria-label="ناوبری ارائه" dir="rtl"><div className="brand-mark"><i /><span>دیجی‌پی</span><b>کشف محصول</b></div><div className="progress-wrap"><span>{numbers[current]}</span><div className="progress-track"><i style={{ width: `${((current + 1) / slides.length) * 100}%` }} /></div><span>{numbers[slides.length - 1]}</span></div><div className="nav-buttons"><button onClick={() => go(current - 1)} disabled={current === 0} aria-label="اسلاید قبل"><Arrow flip /></button><button onClick={() => go(current + 1)} disabled={current === slides.length - 1} aria-label="اسلاید بعد"><Arrow /></button></div></nav></main>
}
