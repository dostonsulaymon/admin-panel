import React, { useState, useEffect } from 'react';
import { Search, Edit, Trash2, Plus, Save, X, Eye, MessageCircle } from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('words');
  const [words, setWords] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWord, setSelectedWord] = useState(null);
  const [editingWord, setEditingWord] = useState(null);
  const [editingDefinition, setEditingDefinition] = useState(null);
  const [editingExample, setEditingExample] = useState(null);
  const [showAddDefinition, setShowAddDefinition] = useState(false);
  const [showAddExample, setShowAddExample] = useState(false);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('adminToken') || '');

  // API base URL - adjust this to your backend URL
  const API_BASE = 'https://api.words.uz/api'; // Change this to your actual API URL

  // API helper function
  const apiCall = async (endpoint, options = {}) => {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    
    return response.json();
  };

  // Login function
  const handleLogin = async (email, password) => {
    try {
      const result = await fetch(`${API_BASE}/auth/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await result.json();
      if (data.data?.accessToken) {
        setAccessToken(data.data.accessToken);
        localStorage.setItem('adminToken', data.data.accessToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  // Search similar words
  const searchWords = async (term) => {
    if (!term.trim()) {
      setWords([]);
      return;
    }
    
    try {
      setLoading(true);
      const data = await apiCall(`/words/similar/${encodeURIComponent(term)}`);
      setWords(data || []);
    } catch (error) {
      console.error('Search error:', error);
      alert('Error searching words');
    } finally {
      setLoading(false);
    }
  };

  // Get word details
  const getWordDetails = async (wordId) => {
    try {
      setLoading(true);
      const data = await apiCall(`/words/single/${wordId}`);
      setSelectedWord(data);
    } catch (error) {
      console.error('Error fetching word details:', error);
      alert('Error fetching word details');
    } finally {
      setLoading(false);
    }
  };

  // Update functions
  const updateWord = async (wordId, updateData) => {
    try {
      await apiCall(`/words/${wordId}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
      alert('Word updated successfully');
      setEditingWord(null);
      getWordDetails(wordId);
    } catch (error) {
      console.error('Update error:', error);
      alert('Error updating word');
    }
  };

  const updateDefinition = async (wordId, definitionId, updateData) => {
    try {
      await apiCall(`/words/${wordId}/definitions/${definitionId}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
      alert('Definition updated successfully');
      setEditingDefinition(null);
      getWordDetails(wordId);
    } catch (error) {
      console.error('Update error:', error);
      alert('Error updating definition');
    }
  };

  const updateExample = async (wordId, exampleId, updateData) => {
    try {
      await apiCall(`/words/${wordId}/examples/${exampleId}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
      alert('Example updated successfully');
      setEditingExample(null);
      getWordDetails(wordId);
    } catch (error) {
      console.error('Update error:', error);
      alert('Error updating example');
    }
  };

  const addDefinition = async (wordId, definitionData) => {
    try {
      await apiCall(`/words/${wordId}/definitions`, {
        method: 'POST',
        body: JSON.stringify(definitionData),
      });
      alert('Definition added successfully');
      setShowAddDefinition(false);
      getWordDetails(wordId);
    } catch (error) {
      console.error('Add error:', error);
      alert('Error adding definition');
    }
  };

  const addExample = async (wordId, exampleData) => {
    try {
      await apiCall(`/words/${wordId}/examples`, {
        method: 'POST',
        body: JSON.stringify(exampleData),
      });
      alert('Example added successfully');
      setShowAddExample(false);
      getWordDetails(wordId);
    } catch (error) {
      console.error('Add error:', error);
      alert('Error adding example');
    }
  };

  const deleteDefinition = async (wordId, definitionId) => {
    if (!confirm('Are you sure you want to delete this definition?')) return;
    
    try {
      await apiCall(`/words/${wordId}/definitions/${definitionId}`, {
        method: 'DELETE',
      });
      alert('Definition deleted successfully');
      getWordDetails(wordId);
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting definition');
    }
  };

  const deleteExample = async (wordId, exampleId) => {
    if (!confirm('Are you sure you want to delete this example?')) return;
    
    try {
      await apiCall(`/words/${wordId}/examples/${exampleId}`, {
        method: 'DELETE',
      });
      alert('Example deleted successfully');
      getWordDetails(wordId);
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting example');
    }
  };

  // Login Form Component
  const LoginForm = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLogging, setIsLogging] = useState(false);

    const onSubmit = async (e) => {
      e.preventDefault();
      setIsLogging(true);
      const success = await handleLogin(email, password);
      setIsLogging(false);
      if (!success) {
        alert('Login failed. Please check your credentials.');
      }
    };

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-gray-600 mt-2">Sign in to manage words</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                placeholder="Enter your email"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                placeholder="Enter your password"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLogging}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 font-medium"
            >
              {isLogging ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  };

  // Word Edit Form
  const WordEditForm = ({ word, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      titleUz: word.titleUz || '',
      transcription: word.transcription || '',
      usageFrequency: word.usageFrequency || 0,
      synonyms: word.synonyms ? word.synonyms.join(', ') : '',
      anagrams: word.anagrams ? word.anagrams.join(', ') : ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave({
        ...formData,
        synonyms: formData.synonyms.split(',').map(s => s.trim()).filter(s => s),
        anagrams: formData.anagrams.split(',').map(s => s.trim()).filter(s => s)
      });
    };

    return (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Uzbek Title</label>
              <input
                type="text"
                value={formData.titleUz}
                onChange={(e) => setFormData({ ...formData, titleUz: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Transcription</label>
              <input
                type="text"
                value={formData.transcription}
                onChange={(e) => setFormData({ ...formData, transcription: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="/transcription/"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Usage Frequency (0-100)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.usageFrequency}
              onChange={(e) => setFormData({ ...formData, usageFrequency: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Synonyms (comma separated)</label>
            <input
              type="text"
              value={formData.synonyms}
              onChange={(e) => setFormData({ ...formData, synonyms: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="word1, word2, word3"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Anagrams (comma separated)</label>
            <input
              type="text"
              value={formData.anagrams}
              onChange={(e) => setFormData({ ...formData, anagrams: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="anagram1, anagram2"
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button 
              type="submit" 
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </button>
            <button 
              type="button" 
              onClick={onCancel} 
              className="flex items-center px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition duration-200"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  };

  // Definition Edit Form
  const DefinitionEditForm = ({ definition, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      typeEn: definition?.typeEn || '',
      typeUz: definition?.typeUz || '',
      meaning: definition?.meaning || '',
      plural: definition?.plural || ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave(formData);
    };

    return (
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Type (English)</label>
              <input
                type="text"
                value={formData.typeEn}
                onChange={(e) => setFormData({ ...formData, typeEn: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500"
                placeholder="noun, verb, adjective..."
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Type (Uzbek)</label>
              <input
                type="text"
                value={formData.typeUz}
                onChange={(e) => setFormData({ ...formData, typeUz: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500"
                placeholder="ot, fe'l, sifat..."
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Meaning</label>
            <textarea
              value={formData.meaning}
              onChange={(e) => setFormData({ ...formData, meaning: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 resize-none"
              rows="3"
              placeholder="Enter the definition..."
              required
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Plural Form</label>
            <input
              type="text"
              value={formData.plural}
              onChange={(e) => setFormData({ ...formData, plural: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500"
              placeholder="Optional plural form"
            />
          </div>
          
          <div className="flex space-x-2 pt-2">
            <button 
              type="submit" 
              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition duration-200"
            >
              Save
            </button>
            <button 
              type="button" 
              onClick={onCancel} 
              className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 transition duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  };

  // Example Edit Form
  const ExampleEditForm = ({ example, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      phrase: example?.phrase || '',
      translation: example?.translation || '',
      isVerified: example?.isVerified ?? true
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave(formData);
    };

    return (
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">English Phrase</label>
            <textarea
              value={formData.phrase}
              onChange={(e) => setFormData({ ...formData, phrase: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none"
              rows="2"
              placeholder="Enter example phrase..."
              required
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Uzbek Translation</label>
            <textarea
              value={formData.translation}
              onChange={(e) => setFormData({ ...formData, translation: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none"
              rows="2"
              placeholder="Enter translation..."
              required
            />
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="verified"
              checked={formData.isVerified}
              onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
              className="mr-2 h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            <label htmlFor="verified" className="text-xs font-medium text-gray-700">Verified Example</label>
          </div>
          
          <div className="flex space-x-2 pt-2">
            <button 
              type="submit" 
              className="px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 transition duration-200"
            >
              Save
            </button>
            <button 
              type="button" 
              onClick={onCancel} 
              className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 transition duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  };

  if (!accessToken) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Words Admin Panel</h1>
              <p className="text-gray-600 mt-1">Manage dictionary entries and content</p>
            </div>
            <button
              onClick={() => {
                setAccessToken('');
                localStorage.removeItem('adminToken');
                setSelectedWord(null);
                setWords([]);
              }}
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
            >
              <X className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
          
          {/* Navigation Tabs */}
          <div className="flex space-x-8 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('words')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition duration-200 ${
                activeTab === 'words'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Words Management
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition duration-200 ${
                activeTab === 'comments'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Comments Management
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'words' && (
          <div className="space-y-8">
            {/* Search Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <Search className="w-5 h-5 mr-2 text-blue-600" />
                  Search Words
                </h2>
                <p className="text-gray-600 text-sm mt-1">Find and manage dictionary entries</p>
              </div>
              <div className="p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Enter word to search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && searchWords(searchTerm)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    />
                  </div>
                  <button
                    onClick={() => searchWords(searchTerm)}
                    disabled={loading}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 font-medium whitespace-nowrap"
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </div>
            </div>

            {/* Search Results */}
            {words.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Search Results ({words.length})</h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {words.map((word) => (
                    <div key={word.id} className="p-6 hover:bg-gray-50 transition duration-150">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-2">
                            <h4 className="text-lg font-semibold text-gray-900">{word.titleEng}</h4>
                            <span className="text-sm text-gray-500">→</span>
                            <h4 className="text-lg font-medium text-blue-600">{word.titleUz}</h4>
                          </div>
                          
                          {word.transcription && (
                            <p className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Pronunciation:</span> {word.transcription}
                            </p>
                          )}
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            {word.usageFrequency && (
                              <span className="flex items-center">
                                <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                                Usage: {word.usageFrequency}%
                              </span>
                            )}
                            <span>{word.definitions?.length || 0} definitions</span>
                            <span>{word.examples?.length || 0} examples</span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => getWordDetails(word.id)}
                          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200 ml-4"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Word Details */}
            {selectedWord && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold">{selectedWord.titleEng}</h3>
                      <p className="text-indigo-100 mt-1">{selectedWord.titleUz}</p>
                      {selectedWord.transcription && (
                        <p className="text-indigo-200 text-sm mt-1">{selectedWord.transcription}</p>
                      )}
                    </div>
                    <button
                      onClick={() => setSelectedWord(null)}
                      className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition duration-200"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-8">
                  {/* Word Information */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="text-lg font-semibold text-gray-900">Word Information</h4>
                      <button
                        onClick={() => setEditingWord(editingWord === selectedWord.id ? null : selectedWord.id)}
                        className="flex items-center px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition duration-200"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        {editingWord === selectedWord.id ? 'Cancel Edit' : 'Edit Word'}
                      </button>
                    </div>
                    
                    {editingWord === selectedWord.id ? (
                      <WordEditForm
                        word={selectedWord}
                        onSave={(data) => updateWord(selectedWord.id, data)}
                        onCancel={() => setEditingWord(null)}
                      />
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Basic Information</h5>
                            <div className="space-y-2 text-sm">
                              <div><span className="font-medium text-gray-600">English:</span> {selectedWord.titleEng}</div>
                              <div><span className="font-medium text-gray-600">Uzbek:</span> {selectedWord.titleUz}</div>
                              <div><span className="font-medium text-gray-600">Transcription:</span> {selectedWord.transcription || 'N/A'}</div>
                              <div><span className="font-medium text-gray-600">Usage Frequency:</span> {selectedWord.usageFrequency || 'N/A'}%</div>
                            </div>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Related Words</h5>
                            <div className="space-y-2 text-sm">
                              <div>
                                <span className="font-medium text-gray-600">Synonyms:</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {selectedWord.synonyms?.length > 0 ? 
                                    selectedWord.synonyms.map((synonym, idx) => (
                                      <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs">
                                        {synonym}
                                      </span>
                                    )) : 
                                    <span className="text-gray-500">None</span>
                                  }
                                </div>
                              </div>
                              <div>
                                <span className="font-medium text-gray-600">Anagrams:</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {selectedWord.anagrams?.length > 0 ? 
                                    selectedWord.anagrams.map((anagram, idx) => (
                                      <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-md text-xs">
                                        {anagram}
                                      </span>
                                    )) : 
                                    <span className="text-gray-500">None</span>
                                  }
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Definitions Section */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="text-lg font-semibold text-gray-900">Definitions ({selectedWord.definitions?.length || 0})</h4>
                      <button
                        onClick={() => setShowAddDefinition(!showAddDefinition)}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Definition
                      </button>
                    </div>

                    {showAddDefinition && (
                      <div className="mb-6">
                        <DefinitionEditForm
                          definition={{}}
                          onSave={(data) => addDefinition(selectedWord.id, data)}
                          onCancel={() => setShowAddDefinition(false)}
                        />
                      </div>
                    )}

                    <div className="space-y-6">
                      {selectedWord.definitions?.map((definition, index) => (
                        <div key={definition.id} className="border border-gray-200 rounded-lg overflow-hidden">
                          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center justify-center w-6 h-6 bg-blue-500 text-white text-sm font-medium rounded-full">
                                  {index + 1}
                                </span>
                                <div className="flex space-x-3 text-sm">
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                    {definition.typeEn}
                                  </span>
                                  <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded">
                                    {definition.typeUz}
                                  </span>
                                  {definition.plural && (
                                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                                      plural: {definition.plural}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => setEditingDefinition(editingDefinition === definition.id ? null : definition.id)}
                                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition duration-200"
                                  title="Edit definition"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteDefinition(selectedWord.id, definition.id)}
                                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition duration-200"
                                  title="Delete definition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="p-4">
                            {editingDefinition === definition.id ? (
                              <DefinitionEditForm
                                definition={definition}
                                onSave={(data) => updateDefinition(selectedWord.id, definition.id, data)}
                                onCancel={() => setEditingDefinition(null)}
                              />
                            ) : (
                              <div>
                                <p className="text-gray-900 mb-3">{definition.meaning}</p>

                                {/* Sub-meanings */}
                                {definition.others?.length > 0 && (
                                  <div className="ml-4 border-l-2 border-gray-200 pl-4">
                                    <h6 className="font-medium text-sm text-gray-700 mb-3">Additional Meanings:</h6>
                                    <div className="space-y-3">
                                      {definition.others.map((meaning, idx) => (
                                        <div key={meaning.id} className="bg-gray-50 rounded-md p-3">
                                          <p className="text-sm text-gray-800 mb-2">{meaning.meaning}</p>
                                          {meaning.examples?.length > 0 && (
                                            <div className="ml-3">
                                              {meaning.examples.map((example, exIdx) => (
                                                <div key={exIdx} className="text-xs text-gray-600 italic mb-1">
                                                  <span className="font-medium">"{example.phrase}"</span> - {example.translation}
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}

                      {(!selectedWord.definitions || selectedWord.definitions.length === 0) && (
                        <div className="text-center py-8 text-gray-500">
                          <p>No definitions available.</p>
                          <p className="text-sm mt-1">Click "Add Definition" to create the first one.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Examples Section */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="text-lg font-semibold text-gray-900">Examples ({selectedWord.examples?.length || 0})</h4>
                      <button
                        onClick={() => setShowAddExample(!showAddExample)}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Example
                      </button>
                    </div>

                    {showAddExample && (
                      <div className="mb-6">
                        <ExampleEditForm
                          example={{}}
                          onSave={(data) => addExample(selectedWord.id, data)}
                          onCancel={() => setShowAddExample(false)}
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {selectedWord.examples?.map((example, index) => (
                        <div key={example.id} className="border border-gray-200 rounded-lg overflow-hidden">
                          <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-3 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="flex items-center justify-center w-6 h-6 bg-green-500 text-white text-sm font-medium rounded-full">
                                  {index + 1}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  example.isVerified ? 
                                    'bg-green-100 text-green-800' : 
                                    'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {example.isVerified ? '✓ Verified' : '⚠ Unverified'}
                                </span>
                              </div>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => setEditingExample(editingExample === example.id ? null : example.id)}
                                  className="p-1 text-blue-600 hover:bg-blue-100 rounded transition duration-200"
                                  title="Edit example"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteExample(selectedWord.id, example.id)}
                                  className="p-1 text-red-600 hover:bg-red-100 rounded transition duration-200"
                                  title="Delete example"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="p-4">
                            {editingExample === example.id ? (
                              <ExampleEditForm
                                example={example}
                                onSave={(data) => updateExample(selectedWord.id, example.id, data)}
                                onCancel={() => setEditingExample(null)}
                              />
                            ) : (
                              <div className="space-y-2">
                                <div className="bg-blue-50 rounded-md p-3">
                                  <p className="text-gray-900 font-medium">"{example.phrase}"</p>
                                </div>
                                <div className="bg-indigo-50 rounded-md p-3">
                                  <p className="text-gray-700 italic">"{example.translation}"</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {(!selectedWord.examples || selectedWord.examples.length === 0) && (
                      <div className="text-center py-8 text-gray-500">
                        <p>No examples available.</p>
                        <p className="text-sm mt-1">Click "Add Example" to create the first one.</p>
                      </div>
                    )}
                  </div>

                  {/* Verb Forms Section */}
                  {selectedWord.verbForms?.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-6">Verb Forms ({selectedWord.verbForms.length})</h4>
                      <div className="space-y-4">
                        {selectedWord.verbForms.map((verbForm) => (
                          <div key={verbForm.id} className="border border-gray-200 rounded-lg overflow-hidden">
                            <div className="bg-yellow-50 px-4 py-3 border-b border-gray-200">
                              <h5 className="font-medium text-gray-900">{verbForm.tense}</h5>
                            </div>
                            <div className="p-4">
                              <pre className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md overflow-auto whitespace-pre-wrap">
                                {JSON.stringify(verbForm.content, null, 2)}
                              </pre>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Comments Tab */}
        {activeTab === 'comments' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-6 border-b border-gray-200">
              <div className="flex items-center">
                <MessageCircle className="w-6 h-6 mr-3 text-indigo-600" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Comments Management</h2>
                  <p className="text-gray-600 text-sm mt-1">Review and moderate user comments</p>
                </div>
              </div>
            </div>
            <div className="p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Comments Management</h3>
                <p className="text-gray-500 mb-4">
                  This section would contain functionality to review, approve, and manage user comments on dictionary entries.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                  <h4 className="font-medium text-blue-900 mb-2">Features to implement:</h4>
                  <ul className="text-blue-800 text-sm space-y-1">
                    <li>• View pending comments for approval</li>
                    <li>• Moderate inappropriate content</li>
                    <li>• Reply to user feedback</li>
                    <li>• Analytics on comment engagement</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;