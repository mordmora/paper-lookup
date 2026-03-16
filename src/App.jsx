import { useState, useEffect } from 'react';
import { User, Book, BookOpen, GraduationCap, Building2, Search } from 'lucide-react';
import ResultsView from './ResultsView';
import InteractiveParticles from './components/InteractiveParticles';
import './App.css';

function App() {
  const [professors, setProfessors] = useState([]);
  const [formData, setFormData] = useState({
    professorName: '',
    authorName: '',
    paperTitle: '',
    program: '',
    faculty: '',
    scope: 'international',
    articleType: 'cientifico' // Default
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [faculties, setFaculties] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [papers, setPapers] = useState([]);

  useEffect(() => {
    // Fetch professors
    fetch('http://localhost:8081/docentes')
      .then(res => res.json())
      .then(data => setProfessors(data))
      .catch(err => console.error("Error fetching professors:", err));

    // Fetch faculties
    fetch('http://localhost:8081/facultades')
      .then(res => res.json())
      .then(data => setFaculties(data))
      .catch(err => console.error("Error fetching faculties:", err));

    // Fetch papers (unique)
    fetch('http://localhost:8081/papers')
      .then(res => res.json())
      .then(data => setPapers(data))
      .catch(err => console.error("Error fetching papers:", err));
  }, []);

  // Effect to fetch programs when faculty changes
  useEffect(() => {
    if (formData.faculty) {
      const selectedFac = faculties.find(f => f.nombre === formData.faculty);
      if (selectedFac) {
        fetch(`http://localhost:8081/facultades/${selectedFac.id}/programas`)
          .then(res => res.json())
          .then(data => setPrograms(data))
          .catch(err => console.error("Error fetching programs:", err));
      }
    } else {
      setPrograms([]);
    }
  }, [formData.faculty, faculties]);

  // Article types with percentages
  const articleTypes = [
    { id: 'cientifico', label: 'Científico Original - de investigación (100%)' },
    { id: 'reflexion', label: 'De Reflexión (100%)' },
    { id: 'revision', label: 'De revisión (100%)' },
    { id: 'corto', label: 'Corto (60%)' },
    { id: 'carta', label: 'Carta al editor (30%)' },
    { id: 'editorial', label: 'Editorial (30%)' },
    { id: 'rev_tema', label: 'Revisión de tema (30%)' },
    { id: 'reporte_caso', label: 'Reporte de caso (30%)' },
  ];

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 4000); // 4 seconds to match animation duration
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleProfessorChange = (e) => {
    const val = e.target.value;
    setFormData(prev => ({ ...prev, professorName: val }));

    // Auto-fill details if exact match found
    const match = professors.find(p => p.nombre_completo === val);
    if (match) {
      setFormData(prev => ({
        ...prev,
        professorName: val,
        program: match.programa,
        faculty: match.facultad
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    // Custom Validation
    if (!formData.professorName || !formData.authorName || !formData.paperTitle || !formData.faculty || !formData.program) {
      setError("Por favor completa todos los campos para continuar.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:8081/search/paper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paper: formData.paperTitle,
          author: formData.authorName, // This is "Name in paper"
          full_name: formData.professorName, // This is Professor full name
          faculty: formData.faculty,
          program: formData.program,
          article_type: formData.articleType,
          scope: formData.scope
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to validate paper');

      // If no paper data is returned (search failed to find title), show error notification and stay on form
      if (!data.paper || !data.paper.title) {
        setError(data.message || "No se encontró ningún artículo con ese título.");
        setLoading(false);
        return;
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setResult(null);
    setFormData(prev => ({ ...prev, paperTitle: '', authorName: '' })); // Optional: Clear some fields? Or keep them? User usually wants to refine search. Let's keep them.
    // Actually, let's just clear the result to go back to the form state as it was.
  };

  if (result) {
    return <ResultsView result={result} onBack={() => setResult(null)} />;
  }



  return (
    <div className="search-page-container">
      {/* {!result && <InteractiveParticles />} */}
      <div className="card">
        <h1 className="title">PaperLookup</h1>
        <form onSubmit={handleSubmit} className="form-layout" noValidate>

          {/* Left Column - now the main container */}
          <div className="left-column">

            {/* Professor Name */}
            <div className="input-group">
              <div className="icon-wrapper"><User size={20} /></div>
              <input
                list="professors-list"
                type="text"
                placeholder="Nombre del Docente"
                value={formData.professorName}
                onChange={handleProfessorChange}
                required
              />
              <datalist id="professors-list">
                {professors.map(p => (
                  <option key={p.id} value={p.nombre_completo} />
                ))}
              </datalist>
            </div>

            {/* Author Name in Paper - Moved here from right column */}
            <div className="input-group">
              <div className="icon-wrapper"><User size={20} /></div>
              <input
                type="text"
                placeholder="Nombre en el Artículo (ej. J. H. Doe)"
                value={formData.authorName}
                onChange={e => setFormData({ ...formData, authorName: e.target.value })}
                required
              />
            </div>

            {/* Paper Title */}
            <div className="input-group">
              <div className="icon-wrapper"><Book size={20} /></div>
              <input
                list="papers-list"
                type="text"
                placeholder="Título del Artículo"
                value={formData.paperTitle}
                onChange={e => setFormData({ ...formData, paperTitle: e.target.value })}
                required
              />
              <datalist id="papers-list">
                {papers.map(p => (
                  <option key={p.doi} value={p.titulo} />
                ))}
              </datalist>
            </div>

            {/* Faculty */}
            <div className="input-group">
              <div className="icon-wrapper"><Building2 size={20} /></div>
              <select
                value={formData.faculty}
                onChange={e => setFormData({ ...formData, faculty: e.target.value, program: '' })}
                required
              >
                <option value="">Seleccione Facultad</option>
                {faculties.map(fac => (
                  <option key={fac.id} value={fac.nombre}>
                    {fac.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Program */}
            <div className="input-group">
              <div className="icon-wrapper"><BookOpen size={20} /></div>
              <select
                value={formData.program}
                onChange={e => setFormData({ ...formData, program: e.target.value })}
                required
                disabled={!formData.faculty || programs.length === 0}
              >
                <option value="">Seleccione Programa</option>
                {programs.map(prog => (
                  <option key={prog.id} value={prog.nombre}>
                    {prog.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Scope */}
            <div className="scope-selection">
              <label className={formData.scope === 'national' ? 'active' : ''}>
                <input
                  type="radio"
                  name="scope"
                  value="national"
                  checked={formData.scope === 'national'}
                  onChange={e => setFormData({ ...formData, scope: e.target.value })}
                />
                Nacional
              </label>
              <label className={formData.scope === 'international' ? 'active' : ''}>
                <input
                  type="radio"
                  name="scope"
                  value="international"
                  checked={formData.scope === 'international'}
                  onChange={e => setFormData({ ...formData, scope: e.target.value })}
                />
                Internacional
              </label>
            </div>

            <button type="submit" className="search-btn" disabled={loading || !formData.faculty || !formData.program}>
              <Search size={20} />
              {loading ? 'Buscando...' : 'Buscar'}
            </button>

          </div>

          {/* Right Column - Preserved for potential reversion 
          <div className="right-column" style={{ display: 'none' }}>
            <h3>Tipo de articulo</h3>
            <div className="article-types-container">
              <div className="article-types">
                {articleTypes.map(type => (
                  <label key={type.id} className="type-option">
                    <div className={`checkbox-custom ${formData.articleType === type.id ? 'checked' : ''}`}></div>
                    <input
                      type="radio"
                      name="articleType"
                      value={type.id}
                      checked={formData.articleType === type.id}
                      onChange={e => setFormData({ ...formData, articleType: e.target.value })}
                    />
                    <span>{type.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          */}

        </form>
      </div>

      {error && (
        <div className="error-notification">
          <div className="error-icon">
            <div className="error-icon-bar"></div>
            <div className="error-icon-dot"></div>
          </div>
          <div className="error-text">{error}</div>
        </div>
      )}
    </div>
  );
}

export default App;
