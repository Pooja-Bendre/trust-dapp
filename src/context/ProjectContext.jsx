import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mockProjects } from '../utils/mockData';

const ProjectContext = createContext(null);

const getFutureDate = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

const generateTxHash = () => {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) hash += chars[Math.floor(Math.random() * chars.length)];
  return hash;
};

export const ProjectProvider = ({ children }) => {
  // All projects (base mock + user-created)
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('tl_user_projects');
      const userProjects = saved ? JSON.parse(saved) : [];
      return [...mockProjects, ...userProjects];
    } catch {
      return mockProjects;
    }
  });

  // investments: { [walletAddress]: [{ projectId, amount, txHash, timestamp }] }
  const [investments, setInvestments] = useState(() => {
    try {
      const saved = localStorage.getItem('tl_investments');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Persist investments
  useEffect(() => {
    localStorage.setItem('tl_investments', JSON.stringify(investments));
  }, [investments]);

  // Persist user-created projects
  useEffect(() => {
    const userCreated = projects.filter((p) => p.isUserCreated);
    localStorage.setItem('tl_user_projects', JSON.stringify(userCreated));
  }, [projects]);

  // Add project (founder creates one)
  // onChainId: numeric ID returned by the smart contract (undefined for demo projects)
  const addProject = useCallback((formData, founderAddress, onChainId = undefined) => {
    const id = `proj-${Date.now()}`;
    const name = formData.name || 'My Project';
    const target = parseFloat(formData.targetRaise) || 50;

    const milestones = (formData.milestones || []).map((m, idx) => ({
      id: idx + 1,
      name: m.name || `Milestone ${idx + 1}`,
      description: m.description || '',
      status: idx === 0 ? 'active' : 'locked',
      targetDate: m.date
        ? new Date(m.date).toISOString()
        : getFutureDate(30 * (idx + 1)),
      fundsUnlock: parseFloat(m.unlockPercentage) || 25,
    }));

    if (milestones.length === 0) {
      for (let i = 0; i < 4; i++) {
        milestones.push({
          id: i + 1,
          name: `Phase ${i + 1}`,
          description: `Milestone ${i + 1}`,
          status: i === 0 ? 'active' : 'locked',
          targetDate: getFutureDate(30 * (i + 1)),
          fundsUnlock: 25,
        });
      }
    }

    const newProject = {
      id,
      isUserCreated: true,
      name,
      tagline: formData.tagline || '',
      description: formData.description || '',
      category: formData.category || 'Other',
      logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=D4AF37&color=fff&size=200`,
      banner: 'linear-gradient(135deg, #D4AF37, #A8860A)',
      founder: {
        name: formData.founderName || 'Founder',
        role: 'Founder & CEO',
        address: founderAddress,
        trustScore: 4.0,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.founderName || 'Founder')}&background=D4AF37&color=fff&size=200`,
      },
      target,
      raised: 0,
      collateralLocked: target * 0.2,
      investors: 0,
      daysLeft: 30,
      endDate: getFutureDate(30),
      createdAt: new Date().toISOString(),
      trustScore: 70,
      riskLevel: 'MEDIUM',
      status: 'active',
      onChainId: onChainId !== undefined ? onChainId : null, // null = demo/simulated
      milestones,
      aiRiskScores: {
        overall: 70,
        contractSafety: 70,
        teamCredibility: 70,
        tokenomicsHealth: 70,
        communitySentiment: 70,
        marketViability: 70,
        aiSummary:
          'New project submitted for review. AI analysis will complete within 24-48 hours. Collateral locked by founder.',
      },
      tokenomics: {
        name: formData.tokenName || `${name} Token`,
        symbol: formData.tokenSymbol || 'TKN',
        totalSupply: parseInt(formData.totalSupply) || 1000000,
        distribution: {
          publicSale: parseInt(formData.publicSale) || 40,
          team: parseInt(formData.team) || 20,
          liquidity: parseInt(formData.liquidity) || 25,
          reserve: parseInt(formData.reserve) || 15,
        },
      },
      prediction: {
        votesYes: 0,
        votesNo: 0,
        confidenceScore: 50,
        totalStaked: 0,
        voteEndsAt: getFutureDate(7),
        voteActive: true,
      },
      links: {
        website: formData.website || '',
        twitter: formData.twitter || '',
        github: formData.github || '',
        telegram: formData.telegram || '',
      },
      team: [
        {
          name: formData.founderName || 'Founder',
          role: 'CEO & Founder',
          address: founderAddress,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.founderName || 'Founder')}&background=D4AF37&color=fff`,
        },
      ],
    };

    setProjects((prev) => [newProject, ...prev]);
    return id;
  }, []);

  // Invest in project
  const invest = useCallback((projectId, amountBNB, walletAddress) => {
    if (!walletAddress) return null;

    const amount = parseFloat(amountBNB);
    const txHash = generateTxHash();
    const record = { projectId, amount, txHash, timestamp: new Date().toISOString() };

    setInvestments((prev) => {
      const userList = [...(prev[walletAddress] || [])];
      const existIdx = userList.findIndex((i) => i.projectId === projectId);
      if (existIdx >= 0) {
        userList[existIdx] = {
          ...userList[existIdx],
          amount: userList[existIdx].amount + amount,
          txHash,
          timestamp: new Date().toISOString(),
        };
      } else {
        userList.push(record);
      }
      return { ...prev, [walletAddress]: userList };
    });

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, raised: +(p.raised + amount).toFixed(4), investors: p.investors + 1 }
          : p
      )
    );

    return txHash;
  }, []);

  // Helpers
  const getProject = useCallback((id) => projects.find((p) => p.id === id), [projects]);
  const getInvestments = useCallback((addr) => (addr ? investments[addr] || [] : []), [investments]);
  const getFounderProjects = useCallback(
    (addr) => projects.filter((p) => p.founder?.address === addr || (p.isUserCreated && p.founder?.address === addr)),
    [projects]
  );

  return (
    <ProjectContext.Provider
      value={{ projects, addProject, invest, getProject, getInvestments, getFounderProjects, investments }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProjects must be used inside ProjectProvider');
  return ctx;
};

export default ProjectContext;
