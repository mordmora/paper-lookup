import React from 'react';
import { ArrowLeft, Check, CheckSquare, Globe, Calendar, Link as LinkIcon, XSquare, X } from 'lucide-react';
import './ResultsView.css';

const ResultsView = ({ result, onBack }) => {
    if (!result) return null;

    const {
        paper,
        professor,
        classification,
        scoring,
        professor_is_author,
        journal_indexed,
        publindex,
        saved,
        message
    } = result;

    const handleBackClick = () => {
        if (onBack) onBack();
    };

    // Helper to format date if needed, or just use string
    const formatDate = (dateStr) => dateStr || 'N/A';

    // Helper to format date as YYYY-MM (only year and month)
    const formatYearMonth = (dateStr) => {
        if (!dateStr) return 'N/A';
        // Extract YYYY-MM from YYYY-MM-DD format
        const parts = dateStr.split('-');
        if (parts.length >= 2) {
            return `${parts[0]}-${parts[1]}`;
        }
        return dateStr;
    };

    // Helper to build range string
    const dateRange = (indexed, start, end) => {
        if (!indexed) return 'No indexado en fecha de publicación';
        return `Indexado desde ${formatYearMonth(start)} hasta ${formatYearMonth(end)}`;
    };

    // If no paper found error state
    if (!paper || !paper.title) {
        return (
            <div className="results-page-wrapper">
                <header className="results-header-full">
                    <div className="header-inner">
                        <span className="brand-title">PaperLookup</span>
                        <button onClick={handleBackClick} className="back-btn">
                            <ArrowLeft size={24} color="#000" />
                        </button>
                    </div>
                </header>
                <div className="results-container-wrapper">
                    <div className="status-banner" style={{ borderColor: 'red' }}>
                        <div className="status-icon-box" style={{ backgroundColor: 'red' }}>
                            <XSquare size={32} strokeWidth={3} />
                        </div>
                        <div className="status-text">
                            {message || "No se encontró información del artículo."}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="results-page-wrapper">

            {/* Header: Full Width */}
            <header className="results-header-full">
                <div className="header-inner">
                    <span className="brand-title">PaperLookup</span>
                    <button onClick={handleBackClick} className="back-btn">
                        <ArrowLeft size={28} color="#000" />
                    </button>
                </div>
            </header>

            <div className="results-container-wrapper">
                {/* Main Center Title */}
                <h1 className="paper-title-main">
                    {paper.title}
                    <div className="article-type-subtitle">
                        {classification.article_type.toUpperCase()}
                    </div>
                </h1>

                {/* Classification / Status Banner */}
                <div className="status-banner">
                    <div className="status-icon-box" style={{
                        backgroundColor: professor_is_author ? '#000' : '#fff',
                        border: professor_is_author ? 'none' : '3px solid #000'
                    }}>
                        {professor_is_author ? (
                            <Check size={48} color="#fff" strokeWidth={4} />
                        ) : (
                            <X size={48} color="#000" strokeWidth={4} />
                        )}
                    </div>
                    <div className="status-text">
                        {professor_is_author
                            ? `El profesor ${professor.full_name} aparece como autor`
                            : `El profesor ${professor.full_name} NO aparece como autor`}
                    </div>
                </div>

                {/* Conditional Rendering for Details */}
                {professor_is_author && (
                    <>
                        {/* List of Authors */}
                        <div className="section-label">LISTA DE AUTORES</div>
                        <div className="authors-box">
                            {paper.authors.map((auth, idx) => {
                                // Normalize helper for robust comparison: replace dots and HYPHENS with spaces
                                const normalize = (str) => str ? str.toLowerCase().replace(/[\.\-]/g, ' ').replace(/\s+/g, ' ').trim() : '';

                                const authNorm = normalize(auth.name);
                                const profPaperNorm = normalize(professor.as_in_paper);
                                const profFullNorm = normalize(professor.full_name);

                                // Check match against either "as in paper" OR "full name" to be safe
                                const isProf = (profPaperNorm && authNorm.includes(profPaperNorm)) ||
                                    (profFullNorm && authNorm.includes(profFullNorm));

                                return (
                                    <div key={idx} className={`author-item ${isProf ? 'highlight' : ''}`}>
                                        <span>{auth.name}</span>
                                        {isProf && <Check size={24} strokeWidth={4} color="#000" />}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Publindex Section */}
                        <div className="publindex-header">
                            <span className="section-label" style={{ marginBottom: 0 }}>Publindex</span>
                            {journal_indexed && <span className="points-display">Puntos asignados: {scoring.final_points}</span>}
                        </div>

                        <div className="info-card">
                            {journal_indexed ? (
                                <>
                                    <div className="card-row">
                                        <span className="card-label">Categoría</span>
                                        {publindex.category ? (
                                            <div className="category-box">{publindex.category}</div>
                                        ) : (
                                            <div className="category-box" style={{ borderColor: '#ccc', color: '#ccc' }}>N/A</div>
                                        )}
                                    </div>

                                    <div className="journal-info">
                                        <Globe size={20} />
                                        <span>{paper.journal}</span>
                                    </div>

                                    <div className="index-date">
                                        <Calendar size={18} />
                                        <span>
                                            {dateRange(journal_indexed, publindex.indexed_since, publindex.indexed_until)}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Not Indexed Layout */}
                                    <div className="journal-info" style={{ marginBottom: '1.5rem' }}>
                                        <Globe size={20} />
                                        <span style={{ fontWeight: 500 }}>{paper.journal}</span>
                                    </div>

                                    <div style={{ borderTop: '1px solid #ddd', margin: '1rem 0' }}></div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                            <Calendar size={20} />
                                            <span style={{ fontWeight: 'bold' }}>La revista NO aparece indexada</span>
                                        </div>
                                        <X size={32} strokeWidth={3} color="#000" />
                                    </div>
                                </>
                            )}
                        </div>

                        {/* DOI Section */}
                        <div className="simple-card">
                            <span className="simple-label">DOI</span>
                            <a href={paper.doi} target="_blank" rel="noopener noreferrer" className="simple-value" style={{ color: 'inherit', textDecoration: 'none' }}>
                                {paper.doi ? paper.doi.replace('https://doi.org/', '') : 'N/A'}
                            </a>
                        </div>

                        {/* Date Section */}
                        <div className="simple-card">
                            <span className="simple-label">Fecha de publicación</span>
                            <span className="simple-value">{formatDate(paper.publication_date)}</span>
                        </div>
                    </>
                )}

            </div>
        </div>
    );
};

export default ResultsView;
