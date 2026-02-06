import { useContext, useMemo } from 'react'
import { UserContext } from '../../App'
import { BookOpen, ChevronDown, Info } from 'lucide-react'
import './ReaderReference.css'

function ReaderReference() {
  const { indicators } = useContext(UserContext)

  // Group active indicators by category
  const groupedIndicators = useMemo(() => {
    const activeIndicators = indicators.filter(i => i.isActive)
    const grouped = {}
    
    activeIndicators.forEach(indicator => {
      if (!grouped[indicator.category]) {
        grouped[indicator.category] = []
      }
      grouped[indicator.category].push(indicator)
    })

    return grouped
  }, [indicators])

  const categoryColors = {
    'Collaboration': '#038387',
    'Identity': '#8764b8',
    'Clients': '#ca5010',
    'General': '#0078d4',
  }

  return (
    <div className="reader-reference">
      <div className="reference-header">
        <div className="header-logo">
          <div className="logo-icon">
            <BookOpen size={28} />
          </div>
          <div>
            <h1>MCE Key Indicators Reference</h1>
            <p>Live view of all current Key Indicators used for M&A project estimations</p>
          </div>
        </div>
      </div>

      <div className="reference-intro">
        <Info size={18} />
        <p>
          This page displays the current active Key Indicators and their sizing criteria. 
          Use this reference to understand how projects are estimated. 
          The data is grouped by category for easy navigation.
        </p>
      </div>

      <div className="categories-list">
        {Object.entries(groupedIndicators).map(([category, categoryIndicators]) => (
          <div key={category} className="category-section">
            <div 
              className="category-header"
              style={{ borderLeftColor: categoryColors[category] || '#0078d4' }}
            >
              <ChevronDown size={18} />
              <h2>{category}</h2>
              <span className="indicator-count">{categoryIndicators.length} indicators</span>
            </div>

            <div className="indicators-table">
              <table>
                <thead>
                  <tr>
                    <th className="col-title">Title</th>
                    <th className="col-product">Product</th>
                    <th className="col-sizing">Guiding Criteria (S / M / L)</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryIndicators.map(indicator => (
                    <tr key={indicator.id}>
                      <td className="col-title">
                        <div className="indicator-title">
                          <span className="title-text">{indicator.title}</span>
                          <span className="indicator-id">{indicator.indicatorId}</span>
                        </div>
                      </td>
                      <td className="col-product">
                        <span className="product-name">{indicator.product}</span>
                      </td>
                      <td className="col-sizing">
                        <div className="sizing-grid">
                          {indicator.sizing.map(size => (
                            <div 
                              key={size.size} 
                              className={`sizing-item size-${size.size.toLowerCase()}`}
                            >
                              <span className="size-label">{size.size}</span>
                              <span className="size-criteria">{size.criteria}</span>
                              <div className="size-numbers">
                                <span>{size.effortDays} PD</span>
                                <span>{size.durationWeeks} wks</span>
                                <span>€{size.costEUR.toLocaleString()}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <div className="reference-footer">
        <p>
          Last updated: {new Date().toLocaleDateString()} • 
          Total Active Indicators: {indicators.filter(i => i.isActive).length}
        </p>
        <p className="footer-note">
          For questions or updates, contact the M&A Program Team.
        </p>
      </div>
    </div>
  )
}

export default ReaderReference
