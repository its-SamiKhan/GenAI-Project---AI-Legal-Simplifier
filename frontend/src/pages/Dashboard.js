import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileText, 
  MessageCircle, 
  AlertTriangle,
  Plus,
  Eye,
  Trash2,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { documentsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const DashboardContainer = styled.div`
  min-height: 100vh;
  padding: ${props => props.theme.spacing['2xl']} 0;
`;

const DashboardContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${props => props.theme.spacing.md};
`;

const DashboardHeader = styled.div`
  margin-bottom: ${props => props.theme.spacing['2xl']};
`;

const DashboardTitle = styled.h1`
  font-size: ${props => props.theme.typography.fontSize['3xl']};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const DashboardSubtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.typography.fontSize.lg};
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${props => props.theme.spacing.lg};
  margin-bottom: ${props => props.theme.spacing['2xl']};
`;

const ActionCard = styled(motion(Link))`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.xl};
  text-decoration: none;
  color: inherit;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: ${props => props.theme.spacing.md};

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${props => props.theme.shadows.lg};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ActionIcon = styled.div`
  width: 64px;
  height: 64px;
  background: ${props => props.theme.colors.primary}20;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;

const ActionTitle = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.lg};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
`;

const ActionDescription = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.typography.fontSize.sm};
`;

const DocumentsSection = styled.div`
  margin-bottom: ${props => props.theme.spacing['2xl']};
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const SectionTitle = styled.h2`
  font-size: ${props => props.theme.typography.fontSize['2xl']};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
`;

const ViewAllLink = styled(Link)`
  color: ${props => props.theme.colors.primary};
  text-decoration: none;
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};

  &:hover {
    color: ${props => props.theme.colors.primaryHover};
  }
`;

const DocumentsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: ${props => props.theme.spacing.lg};
`;

const DocumentCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`;

const DocumentHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${props => props.theme.spacing.md};
`;

const DocumentTitle = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.base};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.xs};
`;

const DocumentType = styled.span`
  background: ${props => props.theme.colors.primary}20;
  color: ${props => props.theme.colors.primary};
  padding: ${props => props.theme.spacing.xs} ${props => props.theme.spacing.sm};
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: ${props => props.theme.typography.fontSize.xs};
  font-weight: ${props => props.theme.typography.fontWeight.medium};
`;

const DocumentActions = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.textMuted};
  cursor: pointer;
  padding: ${props => props.theme.spacing.xs};
  border-radius: ${props => props.theme.borderRadius.sm};
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.text};
    background: ${props => props.theme.colors.surfaceHover};
  }

  &.delete:hover {
    color: ${props => props.theme.colors.error};
  }
`;

const DocumentMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${props => props.theme.spacing.md};
  font-size: ${props => props.theme.typography.fontSize.sm};
  color: ${props => props.theme.colors.textSecondary};
`;

const RiskIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.xs};
  font-size: ${props => props.theme.typography.fontSize.sm};
  font-weight: ${props => props.theme.typography.fontWeight.medium};

  &.low {
    color: ${props => props.theme.colors.success};
  }

  &.medium {
    color: ${props => props.theme.colors.warning};
  }

  &.high {
    color: ${props => props.theme.colors.error};
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${props => props.theme.spacing['2xl']};
  color: ${props => props.theme.colors.textSecondary};
`;

const EmptyIcon = styled.div`
  width: 64px;
  height: 64px;
  background: ${props => props.theme.colors.surfaceHover};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${props => props.theme.spacing.lg};
  color: ${props => props.theme.colors.textMuted};
`;

const EmptyTitle = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.lg};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const EmptyDescription = styled.p`
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const Dashboard = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const response = await documentsAPI.listDocuments(1, 6);
      setDocuments(response.data.documents);
    } catch (error) {
      console.error('Error loading documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await documentsAPI.deleteDocument(documentId);
      setDocuments(documents.filter(doc => doc.id !== documentId));
      toast.success('Document deleted successfully');
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Failed to delete document');
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel?.toLowerCase()) {
      case 'low': return 'low';
      case 'medium': return 'medium';
      case 'high': return 'high';
      default: return 'low';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  return (
    <DashboardContainer>
      <DashboardContent>
        <DashboardHeader>
          <DashboardTitle>Dashboard</DashboardTitle>
          <DashboardSubtitle>Manage your legal documents and get AI-powered insights</DashboardSubtitle>
        </DashboardHeader>

        <QuickActions>
          <ActionCard
            to="/upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <ActionIcon>
              <Upload size={32} />
            </ActionIcon>
            <ActionTitle>Upload Document</ActionTitle>
            <ActionDescription>
              Upload a legal document to get AI-powered analysis and insights
            </ActionDescription>
          </ActionCard>

          <ActionCard
            to="/chat"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <ActionIcon>
              <MessageCircle size={32} />
            </ActionIcon>
            <ActionTitle>Chat Assistant</ActionTitle>
            <ActionDescription>
              Ask questions about your documents and get instant answers
            </ActionDescription>
          </ActionCard>

          <ActionCard
            to="/documents"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <ActionIcon>
              <FileText size={32} />
            </ActionIcon>
            <ActionTitle>View All Documents</ActionTitle>
            <ActionDescription>
              Browse and manage all your uploaded legal documents
            </ActionDescription>
          </ActionCard>
        </QuickActions>

        <DocumentsSection>
          <SectionHeader>
            <SectionTitle>Recent Documents</SectionTitle>
            <ViewAllLink to="/documents">
              View All
              <Plus size={16} />
            </ViewAllLink>
          </SectionHeader>

          {documents.length === 0 ? (
            <EmptyState>
              <EmptyIcon>
                <FileText size={32} />
              </EmptyIcon>
              <EmptyTitle>No documents yet</EmptyTitle>
              <EmptyDescription>
                Upload your first legal document to get started with AI-powered analysis
              </EmptyDescription>
              <ActionCard to="/upload" style={{ maxWidth: '200px', margin: '0 auto' }}>
                <ActionIcon>
                  <Upload size={24} />
                </ActionIcon>
                <ActionTitle>Upload Document</ActionTitle>
              </ActionCard>
            </EmptyState>
          ) : (
            <DocumentsGrid>
              {documents.map((document, index) => (
                <DocumentCard
                  key={document.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <DocumentHeader>
                    <div>
                      <DocumentTitle>{document.fileName}</DocumentTitle>
                      <DocumentType>{document.documentType}</DocumentType>
                    </div>
                    <DocumentActions>
                      <ActionButton
                        onClick={() => window.open(`/document/${document.id}`, '_blank')}
                        title="View Document"
                      >
                        <Eye size={16} />
                      </ActionButton>
                      <ActionButton
                        onClick={() => handleDeleteDocument(document.id)}
                        className="delete"
                        title="Delete Document"
                      >
                        <Trash2 size={16} />
                      </ActionButton>
                    </DocumentActions>
                  </DocumentHeader>

                  <DocumentMeta>
                    <span>
                      <Calendar size={14} />
                      {formatDate(document.uploadTime)}
                    </span>
                    <RiskIndicator className={getRiskColor(document.riskLevel)}>
                      <AlertTriangle size={14} />
                      {document.riskLevel || 'Low'} Risk
                    </RiskIndicator>
                  </DocumentMeta>
                </DocumentCard>
              ))}
            </DocumentsGrid>
          )}
        </DocumentsSection>
      </DashboardContent>
    </DashboardContainer>
  );
};

export default Dashboard;
