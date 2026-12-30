import '../styles/skeleton.css';

/** Loading placeholders in the shape of the real course cards and pages. */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const Block = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <span className={'safal-skeleton ' + className} style={style} aria-hidden="true" />
);

/** Explore AI Courses grid: same columns as the course cards. */
export function CatalogueSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="row g-4 ec-course-grid" role="status" aria-label="Loading courses" aria-busy="true">
      {range(count).map((i) => (
        <div className="col-12 col-md-6 col-xxl-4 ec-card-col" key={i}>
          <div className="safal-skeleton-card">
            <Block className="safal-skeleton-image" />
            <div className="safal-skeleton-body">
              <Block className="safal-skeleton-line" style={{ width: '35%' }} />
              <Block className="safal-skeleton-line safal-skeleton-title" />
              <Block className="safal-skeleton-line" />
              <Block className="safal-skeleton-line" style={{ width: '60%' }} />
              <Block className="safal-skeleton-button" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Home page "Popular AI Courses" row. */
export function PopularSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="row g-4" role="status" aria-label="Loading courses" aria-busy="true">
      {range(count).map((i) => (
        <div className="col-md-2 col-lg-2" key={i}>
          <div className="safal-skeleton-card">
            <Block className="safal-skeleton-image safal-skeleton-image-small" />
            <div className="safal-skeleton-body">
              <Block className="safal-skeleton-line" style={{ width: '45%' }} />
              <Block className="safal-skeleton-line safal-skeleton-title" />
              <Block className="safal-skeleton-line" style={{ width: '55%' }} />
              <Block className="safal-skeleton-button" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Course details page: hero, tabs, content and the price sidebar. */
export function CourseDetailSkeleton() {
  return (
    <div className="safal-skeleton-detail" role="status" aria-label="Loading course" aria-busy="true">
      <div className="safal-skeleton-hero">
        <div className="container-fluid px-4 px-lg-5">
          <div className="row gy-4 align-items-center">
            <div className="col-lg-7">
              <Block className="safal-skeleton-line" style={{ width: 120, height: 22 }} />
              <Block className="safal-skeleton-line safal-skeleton-hero-title" />
              <Block className="safal-skeleton-line safal-skeleton-hero-title" style={{ width: '55%' }} />
              <Block className="safal-skeleton-line" style={{ width: '80%' }} />
              <div className="d-flex gap-3 mt-4">
                <Block className="safal-skeleton-button" style={{ width: 150 }} />
                <Block className="safal-skeleton-button" style={{ width: 190 }} />
              </div>
            </div>
            <div className="col-lg-5"><Block className="safal-skeleton-image safal-skeleton-hero-image" /></div>
          </div>
        </div>
      </div>
      <div className="container-fluid px-4 px-lg-5 py-4">
        <div className="row gx-4 gx-xl-5">
          <div className="col-lg-8">
            <div className="d-flex gap-3 mb-4">{range(4).map((i) => <Block key={i} className="safal-skeleton-line" style={{ width: 110, height: 18 }} />)}</div>
            <Block className="safal-skeleton-line safal-skeleton-title" style={{ width: '30%' }} />
            {range(4).map((i) => <Block key={i} className="safal-skeleton-line" style={{ width: i === 3 ? '65%' : '100%' }} />)}
            <div className="mt-4">{range(4).map((i) => <Block key={i} className="safal-skeleton-row" />)}</div>
          </div>
          <div className="col-lg-4"><div className="safal-skeleton-card safal-skeleton-body">
            <Block className="safal-skeleton-line safal-skeleton-title" style={{ width: '50%' }} />
            <Block className="safal-skeleton-line" style={{ width: '35%' }} />
            <Block className="safal-skeleton-button" />
            <Block className="safal-skeleton-button" />
          </div></div>
        </div>
      </div>
    </div>
  );
}
