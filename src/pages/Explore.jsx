import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import ProjectCard from '../components/project/ProjectCard';
import Badge from '../components/ui/Badge';
import { mockProjects } from '../utils/mockData';
import { CATEGORIES } from '../utils/constants';

const Explore = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRisk, setSelectedRisk] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  // Filter and sort projects
  let filteredProjects = mockProjects.filter((project) => {
    const matchesSearch =
      searchQuery === '' ||
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.tagline.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || project.category === selectedCategory;
    const matchesRisk = selectedRisk === 'All' || project.riskLevel === selectedRisk;

    return matchesSearch && matchesCategory && matchesRisk;
  });

  // Sort projects
  filteredProjects = filteredProjects.sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'funded':
        return b.raised - a.raised;
      case 'trust':
        return b.trustScore - a.trustScore;
      case 'ending':
        return a.daysLeft - b.daysLeft;
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-12">
          <h1 className="heading-lg mb-4">Explore Projects</h1>
          <p className="text-lg text-text-secondary">
            Discover vetted projects with locked collateral and community validation
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="card mb-8 p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            {/* Sort  Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="funded">Most Funded</option>
              <option value="trust">Highest Trust</option>
              <option value="ending">Ending Soon</option>
            </select>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all ${
                showFilters
                  ? 'bg-gold text-white'
                  : 'bg-cream dark:bg-charcoal border border-border hover:border-gold'
              }`}
            >
              <SlidersHorizontal size={20} />
              Filters
            </button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-6 pt-6 border-t border-border"
            >
              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-text-primary mb-3">Category</label>
                <div className="flex flex-wrap gap-2">
                  {['All', ...CATEGORIES.slice(1, 11)].map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                        selectedCategory === category
                          ? 'bg-gold text-white shadow-gold'
                          : 'bg-white dark:bg-charcoal border border-border hover:border-gold'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Risk Filter */}
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-3">Risk Level</label>
                <div className="flex flex-wrap gap-2">
                  {['All', 'LOW', 'MEDIUM', 'HIGH'].map((risk) => (
                    <button
                      key={risk}
                      onClick={() => setSelectedRisk(risk)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                        selectedRisk === risk
                          ? risk === 'LOW'
                            ? 'bg-emerald text-white'
                            : risk === 'MEDIUM'
                            ? 'bg-amber text-white'
                            : risk === 'HIGH'
                            ? 'bg-ruby text-white'
                            : 'bg-gold text-white'
                          : 'bg-white dark:bg-charcoal border border-border hover:border-gold'
                      }`}
                    >
                      {risk}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-text-secondary">
            Showing <span className="font-bold text-gold">{filteredProjects.length}</span> of{' '}
            <span className="font-bold">{mockProjects.length}</span> projects
          </p>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-playfair font-bold text-2xl mb-3">No projects found</h3>
            <p className="text-text-muted mb-6">Try adjusting your filters or search query</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedRisk('All');
              }}
              className="text-gold font-semibold hover:underline"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
