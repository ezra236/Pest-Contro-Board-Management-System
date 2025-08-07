'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Notification } from '@/components/ui/Notification';
import { useProducts, Product, ProductsFilters, CreateProductData, ValidationError } from '@/hooks/useProducts';
import { useCompanies, Company } from '@/hooks/useCompanies';
import { useActiveIngredients, ActiveIngredient } from '@/hooks/useActiveIngredients';
import { useFormulations, Formulation } from '@/hooks/useFormulations';
import { usePests, Pest } from '@/hooks/usePests';
import { useCountries, Country } from '@/hooks/useCountries';
import { useProductClasses, ProductClass } from '@/hooks/useProductClasses';
import { useProductRegistrationTypes, ProductRegistrationType } from '@/hooks/useProductRegistrationTypes';
import { useSituations, Situation } from '@/hooks/useSituations';
import { useActions, Action } from '@/hooks/useActions';

export default function ProductDetailsPage() {
  // API hooks
  const { 
    loading,
    getProducts, 
    createProduct,
    updateProduct,
    deleteProduct 
  } = useProducts();

  const { getCompanies } = useCompanies();
  const { getIngredients } = useActiveIngredients();
  const { getFormulations } = useFormulations();
  const { getPests } = usePests();
  const { getCountries } = useCountries();
  const { getProductClasses } = useProductClasses();
  const { getProductRegistrationTypes } = useProductRegistrationTypes();
  const { getSituations } = useSituations();
  const { getActions } = useActions();

  // State for products and filters
  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCompany, setFilterCompany] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [companies, setCompanies] = useState<string[]>([]);

  // Dropdown options state
  const [dropdownOptions, setDropdownOptions] = useState({
    companies: [] as Company[],
    activeIngredients: [] as ActiveIngredient[],
    formulations: [] as Formulation[],
    pests: [] as Pest[],
    countries: [] as Country[],
    productClasses: [] as ProductClass[],
    registrationTypes: [] as ProductRegistrationType[],
    situations: [] as Situation[],
    actions: [] as Action[]
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showExampleModal, setShowExampleModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState<CreateProductData>({
    trade_name: '',
    registration_no: '',
    active_ingredients: '',
    company: '',
    status: 'Pending',
    registration_date: '',
    registration_expiry_date: '',
    common_name: '',
    chemical_name: '',
    product_classification: 'Insecticide',
    formulation: '',
    concentration: '',
    main_pest: '',
    manufacturer: '',
    country_of_origin: '',
    registrant: '',
    agent: '',
    situation_of_use: '',
    uses: '',
    application_method: '',
    precautions: '',
    registration_type: 'Full Registration'
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Import state
  const [importPreview, setImportPreview] = useState<Record<string, string>[]>([]);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    loadProducts();
    loadDropdownOptions();
  }, [currentPage, itemsPerPage, searchTerm, filterStatus, filterCompany]);

  const loadProducts = async () => {
    try {
      const filters: ProductsFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
        company: filterCompany || undefined,
        sort_by: 'created_at',
        sort_direction: 'desc'
      };

      const response = await getProducts(filters);
      setProducts(response.products);
      setTotalProducts(response.pagination.total);
      setTotalPages(response.pagination.last_page);
      setCompanies(response.filter_options.companies);
    } catch (error) {
      console.error('Failed to load products:', error);
      Notification.error('Error', 'Failed to load products');
    }
  };

  const loadDropdownOptions = async () => {
    try {
      // Load dropdown options in parallel
      const [
        companiesResponse,
        activeIngredientsResponse,
        formulationsResponse,
        pestsResponse,
        countriesResponse,
        productClassesResponse,
        registrationTypesResponse,
        situationsResponse,
        actionsResponse
      ] = await Promise.all([
        getCompanies({ per_page: 1000 }),
        getIngredients({ per_page: 1000 }),
        getFormulations({ per_page: 1000 }),
        getPests({ per_page: 1000 }),
        getCountries({ per_page: 1000 }),
        getProductClasses({ per_page: 1000 }),
        getProductRegistrationTypes({ per_page: 1000 }),
        getSituations({ per_page: 1000 }),
        getActions({ per_page: 1000 })
      ]);

      setDropdownOptions({
        companies: companiesResponse.companies,
        activeIngredients: activeIngredientsResponse.data,
        formulations: formulationsResponse.formulations,
        pests: pestsResponse.pests,
        countries: countriesResponse.countries,
        productClasses: productClassesResponse.productClasses,
        registrationTypes: registrationTypesResponse.productRegistrationTypes,
        situations: situationsResponse.data,
        actions: actionsResponse.actions
      });
    } catch (error) {
      console.error('Failed to load dropdown options:', error);
      Notification.error('Error', 'Failed to load dropdown options');
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      trade_name: '',
      registration_no: '',
      active_ingredients: '',
      company: '',
      status: 'Pending',
      registration_date: '',
      registration_expiry_date: '',
      common_name: '',
      chemical_name: '',
      product_classification: 'Insecticide',
      formulation: '',
      concentration: '',
      main_pest: '',
      manufacturer: '',
      country_of_origin: '',
      registrant: '',
      agent: '',
      situation_of_use: '',
      uses: '',
      application_method: '',
      precautions: '',
      registration_type: 'Full Registration'
    });
    setValidationErrors({});
  };

  // Helper function to get input field styling based on validation errors
  const getInputClassName = (fieldName: keyof CreateProductData, baseClassName: string = "w-full") => {
    const hasError = validationErrors[fieldName];
    return `${baseClassName} ${hasError ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-pcpb-green focus:border-transparent'}`;
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateProductData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Auto-fill Registration Expiry Date when Registration Date is entered
    if (field === 'registration_date' && value) {
      const registrationDate = new Date(value);
      if (!isNaN(registrationDate.getTime())) {
        const expiryDate = new Date(registrationDate);
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        const expiryDateString = expiryDate.toISOString().split('T')[0];
        
        setFormData(prev => ({
          ...prev,
          registration_expiry_date: expiryDateString
        }));
      }
    }
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Helper function to get dropdown value safely
  const getDropdownValue = (field: keyof CreateProductData) => {
    const value = formData[field];
    return value || '';
  };

  // Get filtered products for display (API handles filtering, but we need this for export/print)
  const filteredProducts = products;

  // Pagination handled by API, but we keep these for UI compatibility
  const paginatedProducts = products;

  // Action handlers
  const handleInsert = () => {
    resetForm();
    setSelectedProduct(null);
    setShowInsertModal(true);
  };

  const handleEdit = (product: Product) => {
    // Populate form with existing product data
    setFormData({
      trade_name: product.trade_name,
      registration_no: product.registration_no,
      active_ingredients: product.active_ingredients,
      company: product.company,
      status: product.status,
      registration_date: product.registration_date || '',
      registration_expiry_date: product.registration_expiry_date || '',
      common_name: product.common_name || '',
      chemical_name: product.chemical_name || '',
      product_classification: product.product_classification || 'Insecticide',
      formulation: product.formulation || '',
      concentration: product.concentration || '',
      main_pest: product.main_pest || '',
      manufacturer: product.manufacturer || '',
      country_of_origin: product.country_of_origin || '',
      registrant: product.registrant || '',
      agent: product.agent || '',
      situation_of_use: product.situation_of_use || '',
      uses: product.uses || '',
      application_method: product.application_method || '',
      precautions: product.precautions || '',
      registration_type: product.registration_type || 'Full Registration'
    });
    setValidationErrors({});
    setSelectedProduct(product);
    setShowEditModal(true);
  };

  const handleView = (product: Product) => {
    setSelectedProduct(product);
    setShowViewModal(true);
  };

  const handleDelete = (product: Product) => {
    // Use SweetAlert delete confirmation
    Notification.delete(
      `Delete ${product.trade_name}`,
      `This will permanently remove "${product.trade_name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProduct(product.id);
          Notification.success('Product Deleted!', `${product.trade_name} has been deleted successfully.`);
          await loadProducts(); // Reload the products list
        } catch (error) {
          console.error('Failed to delete product:', error);
          Notification.error('Delete Failed', 'Failed to delete product. Please try again.');
        }
      }
    });
  };

  // Handle form submission
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedProduct) {
        // Update existing product
        await updateProduct(selectedProduct.id, formData);
        Notification.success('Success!', `${formData.trade_name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new product
        await createProduct(formData);
        Notification.success('Success!', `${formData.trade_name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      resetForm();
      await loadProducts(); // Reload the products list
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        if (validationError.validationErrors) {
          setValidationErrors(validationError.validationErrors);
          
          // Show a more helpful error message
          const errorCount = Object.keys(validationError.validationErrors).length;
          const errorMessage = errorCount === 1 
            ? 'Please correct the error below and try again.'
            : `Please correct the ${errorCount} errors below and try again.`;
          
          Notification.error('Validation Error', errorMessage);
        } else {
          Notification.error('Error', error.message);
        }
      } else {
        // Handle other types of errors
        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
        Notification.error('Error', `Failed to ${selectedProduct ? 'update' : 'create'} product. ${errorMessage}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Export functions
  const handleExportCSV = () => {
    try {
      // Create CSV headers
      const headers = [
        'Product Name',
        'Registration No',
        'Active Ingredients', 
        'Company',
        'Status',
        'Registration Type',
        'Expiry Date',
        'Common Name',
        'Formulation',
        'Concentration',
        'Main Pest',
        'Uses'
      ];

      // Convert filtered products to CSV data
      const csvData = filteredProducts.map(product => [
        product.trade_name,
        product.registration_no,
        product.active_ingredients,
        product.company,
        product.status,
        product.registration_type || 'N/A',
        product.registration_expiry_date || 'N/A',
        product.common_name || 'N/A',
        product.formulation || 'N/A',
        product.concentration || 'N/A',
        product.main_pest || 'N/A',
        product.uses || 'N/A'
      ]);

      // Create CSV content
      const csvContent = [
        headers.join(','),
        ...csvData.map(row => row.map(field => `"${field}"`).join(','))
      ].join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `PCPB_Products_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      Notification.success(
        'Export Successful!', 
        `${filteredProducts.length} products exported to CSV successfully.`
      );
    } catch (error) {
      console.error('Export failed:', error);
      Notification.error('Export Failed', 'Failed to export products to CSV. Please try again.');
    }
  };

  // Import functions
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportFile(file);
    setImportErrors([]);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (file.name.endsWith('.csv')) {
        parseCSV(text);
      } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        // For Excel files, we'll parse as CSV for now
        // In a real implementation, you'd use a library like xlsx
        parseCSV(text);
      } else {
        setImportErrors(['Unsupported file format. Please use CSV or Excel files.']);
      }
    };
    reader.readAsText(file);
  };

  const parseCSV = (csvText: string) => {
    try {
      const lines = csvText.split('\n').filter(line => line.trim());
      if (lines.length < 2) {
        setImportErrors(['File must contain at least a header row and one data row.']);
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const data = lines.slice(1).map((line) => {
        const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
        const row: Record<string, string> = {};
        headers.forEach((header, headerIndex) => {
          row[header] = values[headerIndex] || '';
        });
        return row;
      });

      // Validate the data
      const errors = validateImportData(data, headers);
      setImportErrors(errors);
      
      if (errors.length === 0) {
        setImportPreview(data);
      } else {
        setImportPreview([]);
      }
    } catch {
      setImportErrors(['Error parsing file. Please check the file format.']);
      setImportPreview([]);
    }
  };

  const validateImportData = (data: Record<string, string>[], headers: string[]): string[] => {
    const errors: string[] = [];
    const requiredFields = ['Registration Number', 'Product Name', 'Active Ingredients', 'Company', 'Status'];
    const validStatuses = ['Active', 'Pending', 'Inactive', 'Expired'];

    // Check required headers
    const missingHeaders = requiredFields.filter(field => !headers.includes(field));
    if (missingHeaders.length > 0) {
      errors.push(`Missing required columns: ${missingHeaders.join(', ')}`);
    }

    // Validate each row
    data.forEach((row, index) => {
      const rowNumber = index + 2; // +2 because we start from row 2 (after header)

      // Check required fields
      requiredFields.forEach(field => {
        if (!row[field] || row[field].trim() === '') {
          errors.push(`Row ${rowNumber}: ${field} is required`);
        }
      });

      // Validate status
      if (row['Status'] && !validStatuses.includes(row['Status'])) {
        errors.push(`Row ${rowNumber}: Status must be one of: ${validStatuses.join(', ')}`);
      }

      // Validate dates
      if (row['Registration Date'] && !isValidDate(row['Registration Date'])) {
        errors.push(`Row ${rowNumber}: Registration Date must be in YYYY-MM-DD format`);
      }

      if (row['Registration Expiry Date'] && !isValidDate(row['Registration Expiry Date'])) {
        errors.push(`Row ${rowNumber}: Registration Expiry Date must be in YYYY-MM-DD format`);
      }

      // Check for duplicate registration numbers
      const registrationNumber = row['Registration Number'];
      if (registrationNumber) {
        const duplicates = data.filter((r, i) => 
          i !== index && r['Registration Number'] === registrationNumber
        );
        if (duplicates.length > 0) {
          errors.push(`Row ${rowNumber}: Registration Number "${registrationNumber}" is duplicated`);
        }
      }
    });

    return errors;
  };

  const isValidDate = (dateString: string): boolean => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) return false;
    
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  };

  const downloadExampleFile = () => {
    const headers = [
      'Registration Number',
      'Product Name',
      'Active Ingredients',
      'Company',
      'Status',
      'Registration Date',
      'Registration Expiry Date',
      'Common Name',
      'Chemical Name',
      'Product Classification',
      'Formulation',
      'Concentration',
      'Main Pest',
      'Manufacturer',
      'Country of Origin',
      'Registrant',
      'Agent',
      'Situation of Use',
      'Uses',
      'Application Method',
      'Precautions',
      'Registration Type'
    ];

    const exampleData = [
      [
        'REG-001-2024',
        'Sample Insecticide A',
        'Deltamethrin',
        'Sample Company Ltd',
        'Active',
        '2024-01-15',
        '2029-01-15',
        'Sample Common Name',
        'Sample Chemical Name',
        'Insecticide',
        'Emulsifiable Concentrate',
        '2.5% w/v',
        'Cotton Bollworm',
        'Sample Manufacturer',
        'Kenya',
        'Sample Registrant',
        'Sample Agent',
        'Agricultural',
        'Control of cotton bollworm in cotton fields',
        'Foliar spray',
        'Wear protective clothing during application',
        'Full Registration'
      ],
      [
        'REG-002-2024',
        'Sample Herbicide B',
        'Glyphosate',
        'Another Company Ltd',
        'Pending',
        '2024-02-01',
        '2029-02-01',
        'Another Common Name',
        'Another Chemical Name',
        'Herbicide',
        'Soluble Liquid',
        '41% w/v',
        'Broadleaf Weeds',
        'Another Manufacturer',
        'Kenya',
        'Another Registrant',
        'Another Agent',
        'Agricultural',
        'Control of broadleaf weeds in maize fields',
        'Directed spray',
        'Avoid drift to non-target plants',
        'Provisional Registration'
      ]
    ];

    const csvContent = [
      headers.join(','),
      ...exampleData.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'PCPB_Products_Import_Example.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    Notification.success(
      'Example Downloaded!', 
      'Example CSV file downloaded successfully. Use this as a template for your import.'
    );
  };

  const handleImportProducts = async () => {
    if (importPreview.length === 0 || importErrors.length > 0) return;

    setIsImporting(true);
    try {
      // Process each row and create products
      const results = await Promise.allSettled(
        importPreview.map(async (row) => {
          const productData: CreateProductData = {
            trade_name: row['Product Name'] || '',
            registration_no: row['Registration Number'] || '',
            active_ingredients: row['Active Ingredients'] || '',
            company: row['Company'] || '',
            status: row['Status'] || 'Pending',
            registration_date: row['Registration Date'] || undefined,
            registration_expiry_date: row['Registration Expiry Date'] || undefined,
            common_name: row['Common Name'] || undefined,
            chemical_name: row['Chemical Name'] || undefined,
            product_classification: row['Product Classification'] || undefined,
            formulation: row['Formulation'] || undefined,
            concentration: row['Concentration'] || undefined,
            main_pest: row['Main Pest'] || undefined,
            manufacturer: row['Manufacturer'] || undefined,
            country_of_origin: row['Country of Origin'] || undefined,
            registrant: row['Registrant'] || undefined,
            agent: row['Agent'] || undefined,
            situation_of_use: row['Situation of Use'] || undefined,
            uses: row['Uses'] || undefined,
            application_method: row['Application Method'] || undefined,
            precautions: row['Precautions'] || undefined,
            registration_type: row['Registration Type'] || undefined
          };

          return await createProduct(productData);
        })
      );

      // Count successes and failures
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      if (successful > 0) {
        Notification.success(
          'Import Successful!', 
          `Successfully imported ${successful} products.${failed > 0 ? ` ${failed} products failed to import.` : ''}`
        );
        setShowImportModal(false);
        setImportPreview([]);
        setImportFile(null);
        setImportErrors([]);
        await loadProducts(); // Reload the products list
      } else {
        Notification.error(
          'Import Failed', 
          'No products were imported. Please check your data format and try again.'
        );
      }
    } catch (error) {
      console.error('Import failed:', error);
      Notification.error('Import Failed', 'Failed to import products. Please try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const handlePrint = () => {
    try {
      // Create print content
      const printContent = `
        <html>
          <head>
            <title>PCPB Products List</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #059669; margin: 0; }
              .header h2 { color: #1f2937; margin: 5px 0; }
              .info { margin-bottom: 20px; font-size: 14px; }
              table { width: 100%; border-collapse: collapse; font-size: 12px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f8f9fa; font-weight: bold; }
              .status-active { color: #059669; font-weight: bold; }
              .status-inactive { color: #dc2626; font-weight: bold; }
              .status-pending { color: #d97706; font-weight: bold; }
              .status-expired { color: #6b7280; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>PEST CONTROL PRODUCTS BOARD</h1>
              <h2>Registered Products List</h2>
            </div>
            <div class="info">
              <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
              <p><strong>Total Products:</strong> ${filteredProducts.length}</p>
              <p><strong>Filters Applied:</strong> ${searchTerm ? `Search: "${searchTerm}"` : ''} ${filterStatus ? `Status: ${filterStatus}` : ''} ${filterCompany ? `Company: ${filterCompany}` : ''}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Registration No</th>
                  <th>Active Ingredients</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Expiry Date</th>
                </tr>
              </thead>
              <tbody>
                ${filteredProducts.map(product => `
                  <tr>
                    <td>${product.trade_name}</td>
                    <td>${product.registration_no}</td>
                    <td>${product.active_ingredients}</td>
                    <td>${product.company}</td>
                    <td class="status-${product.status.toLowerCase()}">${product.status}</td>
                    <td>${product.registration_expiry_date ? new Date(product.registration_expiry_date).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;

      // Open print window
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);

        Notification.success(
          'Print Ready!', 
          `${filteredProducts.length} products prepared for printing.`
        );
      }
    } catch (error) {
      console.error('Print failed:', error);
      Notification.error('Print Failed', 'Failed to prepare products for printing. Please try again.');
    }
  };

  // Status badge component
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'Active': { className: 'bg-green-100 text-green-800', label: 'Active' },
      'Inactive': { className: 'bg-red-100 text-red-800', label: 'Inactive' },
      'Pending': { className: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      'Expired': { className: 'bg-gray-100 text-gray-800', label: 'Expired' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig['Pending'];
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
        {config.label}
      </span>
    );
  };

  // Statistics - we'll use the filtered results count for now
  const statistics = {
    totalProducts: totalProducts,
    activeProducts: products.filter(p => p.status === 'Active').length,
    pendingProducts: products.filter(p => p.status === 'Pending').length,
    companies: companies.length
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
        <p className="text-gray-600 mt-2">Manage registered pest control products and their details</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <i className="fas fa-boxes text-blue-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <i className="fas fa-check-circle text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Products</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.activeProducts}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <i className="fas fa-clock text-yellow-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Products</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.pendingProducts}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <i className="fas fa-building text-purple-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Companies</p>
              <p className="text-2xl font-bold text-gray-900">{companies.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Products</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-search text-gray-400"></i>
              </div>
              <input
                type="text"
                placeholder="Search by name, registration no, or ingredients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Pending">Pending</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Company</label>
            <select
              value={filterCompany}
              onChange={(e) => setFilterCompany(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
            >
              <option value="">All Companies</option>
              {companies.map(company => (
                <option key={company} value={company}>{company}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Items per Page</label>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>

          <div>
            <Button
              onClick={handleInsert}
              className="w-full bg-pcpb-green hover:bg-emerald-600"
            >
              <i className="fas fa-plus mr-2"></i>
              Add Product
            </Button>
          </div>
        </div>
        
        {/* Action Buttons Row */}
        <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-200">
          <Button
            onClick={handleExportCSV}
            variant="outline"
            className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
          >
            <i className="fas fa-download mr-2"></i>
            Export CSV ({filteredProducts.length} items)
          </Button>
          
          <Button
            onClick={() => setShowImportModal(true)}
            variant="outline"
            className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
          >
            <i className="fas fa-upload mr-2"></i>
            Import Products
          </Button>
          
          <Button
            onClick={handlePrint}
            variant="outline"
            className="bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
          >
            <i className="fas fa-print mr-2"></i>
            Print List
          </Button>
          
          <div className="text-sm text-gray-600 flex items-center">
            <i className="fas fa-info-circle mr-2"></i>
            Export and print functions work on currently filtered results
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Products ({filteredProducts.length})</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registration No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Active Ingredients
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pcpb-green"></div>
                      <span className="ml-2 text-gray-500">Loading products...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No products found. {searchTerm || filterStatus || filterCompany ? 'Try adjusting your filters.' : 'Add your first product using the "Add Product" button above.'}
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{product.trade_name}</div>
                        <div className="text-sm text-gray-500">{product.formulation || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.registration_no}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.active_ingredients}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.company}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(product.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
        <button
                          onClick={() => handleView(product)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View Details"
                        >
                          <i className="fas fa-eye"></i>
        </button>
        <button
                          onClick={() => handleEdit(product)}
                          className="text-pcpb-green hover:text-emerald-600"
                          title="Edit Product"
                        >
                          <i className="fas fa-edit"></i>
        </button>
        <button
                          onClick={() => handleDelete(product)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete Product"
                        >
                          <i className="fas fa-trash"></i>
        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{filteredProducts.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredProducts.length)}</span> of{' '}
                <span className="font-medium">{totalProducts}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-chevron-left"></i>
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === pageNum
                          ? 'z-10 bg-pcpb-green border-pcpb-green text-white'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Modals will be added in next part */}
      
      {/* Insert Product Modal */}
      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add New Product"
        size="xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowInsertModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="insert-product-form"
              className="bg-pcpb-green hover:bg-emerald-600"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              <i className="fas fa-save mr-2"></i>
              {isSubmitting ? 'Creating...' : 'Save Product'}
            </Button>
          </>
        }
      >
        <form id="insert-product-form" className="space-y-6" onSubmit={handleSubmitForm}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Number *
              </label>
              <Input
                type="text"
                placeholder="Enter registration number"
                className={getInputClassName('registration_no')}
                value={formData.registration_no}
                onChange={(e) => handleFormChange('registration_no', e.target.value)}
              />
              {validationErrors.registration_no && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.registration_no}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <Input
                type="text"
                placeholder="Enter product name"
                className={getInputClassName('trade_name')}
                value={formData.trade_name}
                onChange={(e) => handleFormChange('trade_name', e.target.value)}
              />
              {validationErrors.trade_name && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.trade_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Active Ingredients *
              </label>
              <Select
                options={[
                  { value: '', label: 'Select Active Ingredients' },
                  ...dropdownOptions.activeIngredients.map(ingredient => ({
                    value: ingredient.name,
                    label: ingredient.name
                  }))
                ]}
                className={getInputClassName('active_ingredients')}
                placeholder="Select active ingredients"
                value={getDropdownValue('active_ingredients')}
                onChange={(e) => handleFormChange('active_ingredients', e.target.value)}
              />
              {validationErrors.active_ingredients && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.active_ingredients}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company *
              </label>
              <Select
                options={[
                  { value: '', label: 'Select Company' },
                  ...dropdownOptions.companies.map(company => ({
                    value: company.name,
                    label: company.name
                  }))
                ]}
                className={getInputClassName('company')}
                placeholder="Select company"
                value={getDropdownValue('company')}
                onChange={(e) => handleFormChange('company', e.target.value)}
              />
              {validationErrors.company && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.company}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Status
              </label>
              <Select
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Pending', label: 'Pending' },
                  { value: 'Inactive', label: 'Inactive' },
                  { value: 'Expired', label: 'Expired' }
                ]}
                className="w-full"
                placeholder="Select status"
                value={formData.status}
                onChange={(e) => handleFormChange('status', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Date
              </label>
              <Input
                type="date"
                className={getInputClassName('registration_date')}
                value={formData.registration_date}
                onChange={(e) => handleFormChange('registration_date', e.target.value)}
              />
              {validationErrors.registration_date && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.registration_date}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Expiry Date
              </label>
              <Input
                type="date"
                className={getInputClassName('registration_expiry_date')}
                value={formData.registration_expiry_date}
                onChange={(e) => handleFormChange('registration_expiry_date', e.target.value)}
              />
              {validationErrors.registration_expiry_date && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.registration_expiry_date}</p>
              )}
            </div>
            </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Common Name
              </label>
              <Input
                type="text"
                placeholder="Enter common name"
                className={getInputClassName('common_name')}
                value={formData.common_name}
                onChange={(e) => handleFormChange('common_name', e.target.value)}
              />
              {validationErrors.common_name && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.common_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Chemical Name
              </label>
              <Input
                type="text"
                placeholder="Enter chemical name"
                className={getInputClassName('chemical_name')}
                value={formData.chemical_name}
                onChange={(e) => handleFormChange('chemical_name', e.target.value)}
              />
              {validationErrors.chemical_name && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.chemical_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Classification
              </label>
              <Select
                options={[
                  { value: '', label: 'Select Product Classification' },
                  ...dropdownOptions.productClasses.map(productClass => ({
                    value: productClass.name,
                    label: productClass.name
                  }))
                ]}
                className={getInputClassName('product_classification')}
                value={getDropdownValue('product_classification')}
                onChange={(e) => handleFormChange('product_classification', e.target.value)}
              />
              {validationErrors.product_classification && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.product_classification}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Formulation
              </label>
              <Select
                options={[
                  { value: '', label: 'Select Formulation' },
                  ...dropdownOptions.formulations.map(formulation => ({
                    value: formulation.name,
                    label: formulation.name
                  }))
                ]}
                className={getInputClassName('formulation')}
                value={getDropdownValue('formulation')}
                onChange={(e) => handleFormChange('formulation', e.target.value)}
              />
              {validationErrors.formulation && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.formulation}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Manufacturer
              </label>
              <Input
                type="text"
                placeholder="Enter manufacturer"
                className={getInputClassName('manufacturer')}
                value={formData.manufacturer}
                onChange={(e) => handleFormChange('manufacturer', e.target.value)}
              />
              {validationErrors.manufacturer && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.manufacturer}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country of Origin
              </label>
              <Select
                options={[
                  { value: '', label: 'Select Country' },
                  ...dropdownOptions.countries.map(country => ({
                    value: country.name,
                    label: country.name
                  }))
                ]}
                placeholder="Select country of origin"
                className={getInputClassName('country_of_origin')}
                value={getDropdownValue('country_of_origin')}
                onChange={(e) => handleFormChange('country_of_origin', e.target.value)}
              />
              {validationErrors.country_of_origin && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.country_of_origin}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Concentration
              </label>
              <Input
                type="text"
                placeholder="Enter concentration"
                className={getInputClassName('concentration')}
                value={formData.concentration}
                onChange={(e) => handleFormChange('concentration', e.target.value)}
              />
              {validationErrors.concentration && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.concentration}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Main Pest
              </label>
              <Select
                options={[
                  { value: '', label: 'Select Main Pest' },
                  ...dropdownOptions.pests.map(pest => ({
                    value: pest.name,
                    label: pest.name
                  }))
                ]}
                placeholder="Select main pest controlled"
                className={getInputClassName('main_pest')}
                value={getDropdownValue('main_pest')}
                onChange={(e) => handleFormChange('main_pest', e.target.value)}
              />
              {validationErrors.main_pest && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.main_pest}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Uses
            </label>
            <textarea
              rows={3}
              placeholder="Describe the product uses"
              className={getInputClassName('uses', 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent')}
              value={formData.uses}
              onChange={(e) => handleFormChange('uses', e.target.value)}
            />
            {validationErrors.uses && (
              <p className="text-red-500 text-xs mt-1">{validationErrors.uses}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registrant
              </label>
              <Input
                type="text"
                placeholder="Enter registrant"
                className={getInputClassName('registrant')}
                value={formData.registrant}
                onChange={(e) => handleFormChange('registrant', e.target.value)}
              />
              {validationErrors.registrant && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.registrant}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agent
              </label>
              <Input
                type="text"
                placeholder="Enter agent"
                className={getInputClassName('agent')}
                value={formData.agent}
                onChange={(e) => handleFormChange('agent', e.target.value)}
              />
              {validationErrors.agent && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.agent}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Situation of Use
              </label>
              <Select
                options={[
                  { value: '', label: 'Select Situation of Use' },
                  ...dropdownOptions.situations.map(situation => ({
                    value: situation.name,
                    label: situation.name
                  }))
                ]}
                placeholder="Select situation of use"
                className={getInputClassName('situation_of_use')}
                value={getDropdownValue('situation_of_use')}
                onChange={(e) => handleFormChange('situation_of_use', e.target.value)}
              />
              {validationErrors.situation_of_use && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.situation_of_use}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Application Method
              </label>
              <textarea
                rows={2}
                placeholder="Describe the application method"
                className={getInputClassName('application_method', 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent')}
                value={formData.application_method}
                onChange={(e) => handleFormChange('application_method', e.target.value)}
              />
              {validationErrors.application_method && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.application_method}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Precautions
            </label>
            <textarea
              rows={3}
              placeholder="Describe safety precautions"
              className={getInputClassName('precautions', 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent')}
              value={formData.precautions}
              onChange={(e) => handleFormChange('precautions', e.target.value)}
            />
            {validationErrors.precautions && (
              <p className="text-red-500 text-xs mt-1">{validationErrors.precautions}</p>
            )}
          </div>
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title={`Edit Product: ${selectedProduct?.trade_name}`}
        size="xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowEditModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          <Button
              type="submit"
              form="edit-product-form"
              className="bg-pcpb-green hover:bg-emerald-600"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              <i className="fas fa-save mr-2"></i>
              {isSubmitting ? 'Updating...' : 'Update Product'}
                </Button>
          </>
        }
      >
        {selectedProduct && (
          <form id="edit-product-form" className="space-y-6" onSubmit={handleSubmitForm}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Number *
                </label>
                <Input
                  type="text"
                  className={getInputClassName('registration_no')}
                  value={formData.registration_no}
                  onChange={(e) => handleFormChange('registration_no', e.target.value)}
                />
                {validationErrors.registration_no && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.registration_no}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <Input
                  type="text"
                  className={getInputClassName('trade_name')}
                  value={formData.trade_name}
                  onChange={(e) => handleFormChange('trade_name', e.target.value)}
                />
                {validationErrors.trade_name && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.trade_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Active Ingredients *
                </label>
                <Select
                  options={[
                    { value: '', label: 'Select Active Ingredients' },
                    ...dropdownOptions.activeIngredients.map(ingredient => ({
                      value: ingredient.name,
                      label: ingredient.name
                    }))
                  ]}
                  className={getInputClassName('active_ingredients')}
                  placeholder="Select active ingredients"
                  value={getDropdownValue('active_ingredients')}
                  onChange={(e) => handleFormChange('active_ingredients', e.target.value)}
                />
                {validationErrors.active_ingredients && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.active_ingredients}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company *
                </label>
                <Select
                  options={[
                    { value: '', label: 'Select Company' },
                    ...dropdownOptions.companies.map(company => ({
                      value: company.name,
                      label: company.name
                    }))
                  ]}
                  className={getInputClassName('company')}
                  placeholder="Select company"
                  value={getDropdownValue('company')}
                  onChange={(e) => handleFormChange('company', e.target.value)}
                />
                {validationErrors.company && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.company}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Status
                </label>
                <Select
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'Inactive', label: 'Inactive' },
                    { value: 'Expired', label: 'Expired' }
                  ]}
                  className="w-full"
                  value={formData.status}
                  onChange={(e) => handleFormChange('status', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Date
                </label>
                <Input
                  type="date"
                  className={getInputClassName('registration_date')}
                  value={formData.registration_date}
                  onChange={(e) => handleFormChange('registration_date', e.target.value)}
                />
                {validationErrors.registration_date && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.registration_date}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Expiry Date
                </label>
                <Input
                  type="date"
                  className={getInputClassName('registration_expiry_date')}
                  value={formData.registration_expiry_date}
                  onChange={(e) => handleFormChange('registration_expiry_date', e.target.value)}
                />
                {validationErrors.registration_expiry_date && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.registration_expiry_date}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Common Name
                </label>
                <Input
                  type="text"
                  className={getInputClassName('common_name')}
                  value={formData.common_name}
                  onChange={(e) => handleFormChange('common_name', e.target.value)}
                />
                {validationErrors.common_name && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.common_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chemical Name
                </label>
                <Input
                  type="text"
                  className={getInputClassName('chemical_name')}
                  value={formData.chemical_name}
                  onChange={(e) => handleFormChange('chemical_name', e.target.value)}
                />
                {validationErrors.chemical_name && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.chemical_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Classification
                </label>
                <Select
                  options={[
                    { value: '', label: 'Select Product Classification' },
                    ...dropdownOptions.productClasses.map(productClass => ({
                      value: productClass.name,
                      label: productClass.name
                    }))
                  ]}
                  className={getInputClassName('product_classification')}
                  value={getDropdownValue('product_classification')}
                  onChange={(e) => handleFormChange('product_classification', e.target.value)}
                />
                {validationErrors.product_classification && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.product_classification}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formulation
                </label>
                <Select
                  options={[
                    { value: '', label: 'Select Formulation' },
                    ...dropdownOptions.formulations.map(formulation => ({
                      value: formulation.name,
                      label: formulation.name
                    }))
                  ]}
                  className={getInputClassName('formulation')}
                  value={getDropdownValue('formulation')}
                  onChange={(e) => handleFormChange('formulation', e.target.value)}
                />
                {validationErrors.formulation && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.formulation}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Manufacturer
                </label>
                <Input
                  type="text"
                  className={getInputClassName('manufacturer')}
                  value={formData.manufacturer}
                  onChange={(e) => handleFormChange('manufacturer', e.target.value)}
                />
                {validationErrors.manufacturer && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.manufacturer}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country of Origin
                </label>
                <Select
                  options={[
                    { value: '', label: 'Select Country' },
                    ...dropdownOptions.countries.map(country => ({
                      value: country.name,
                      label: country.name
                    }))
                  ]}
                  className="w-full"
                  value={getDropdownValue('country_of_origin')}
                  onChange={(e) => handleFormChange('country_of_origin', e.target.value)}
                />
                {validationErrors.country_of_origin && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.country_of_origin}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Concentration
                </label>
                <Input
                  type="text"
                  className={getInputClassName('concentration')}
                  value={formData.concentration}
                  onChange={(e) => handleFormChange('concentration', e.target.value)}
                />
                {validationErrors.concentration && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.concentration}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Main Pest
                </label>
                <Select
                  options={[
                    { value: '', label: 'Select Main Pest' },
                    ...dropdownOptions.pests.map(pest => ({
                      value: pest.name,
                      label: pest.name
                    }))
                  ]}
                  className="w-full"
                  value={getDropdownValue('main_pest')}
                  onChange={(e) => handleFormChange('main_pest', e.target.value)}
                />
                {validationErrors.main_pest && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.main_pest}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Uses
              </label>
              <textarea
                rows={3}
                className={getInputClassName('uses', 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent')}
                value={formData.uses}
                onChange={(e) => handleFormChange('uses', e.target.value)}
              />
              {validationErrors.uses && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.uses}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registrant
                </label>
                <Input
                  type="text"
                  className={getInputClassName('registrant')}
                  value={formData.registrant}
                  onChange={(e) => handleFormChange('registrant', e.target.value)}
                />
                {validationErrors.registrant && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.registrant}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Agent
                </label>
                <Input
                  type="text"
                  className={getInputClassName('agent')}
                  value={formData.agent}
                  onChange={(e) => handleFormChange('agent', e.target.value)}
                />
                {validationErrors.agent && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.agent}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Situation of Use
                </label>
                <Select
                  options={[
                    { value: '', label: 'Select Situation of Use' },
                    ...dropdownOptions.situations.map(situation => ({
                      value: situation.name,
                      label: situation.name
                    }))
                  ]}
                  placeholder="Select situation of use"
                  className={getInputClassName('situation_of_use')}
                  value={getDropdownValue('situation_of_use')}
                  onChange={(e) => handleFormChange('situation_of_use', e.target.value)}
                />
                {validationErrors.situation_of_use && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.situation_of_use}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Application Method
                </label>
                <textarea
                  rows={2}
                  className={getInputClassName('application_method', 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent')}
                  value={formData.application_method}
                  onChange={(e) => handleFormChange('application_method', e.target.value)}
                />
                {validationErrors.application_method && (
                  <p className="text-red-500 text-xs mt-1">{validationErrors.application_method}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precautions
              </label>
              <textarea
                rows={3}
                className={getInputClassName('precautions', 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent')}
                value={formData.precautions}
                onChange={(e) => handleFormChange('precautions', e.target.value)}
              />
              {validationErrors.precautions && (
                <p className="text-red-500 text-xs mt-1">{validationErrors.precautions}</p>
              )}
            </div>
          </form>
        )}
      </Modal>

      {/* View Product Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title={`Product Details: ${selectedProduct?.trade_name}`}
        size="xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowViewModal(false)}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                setShowViewModal(false);
                if (selectedProduct) handleEdit(selectedProduct);
              }}
              className="bg-pcpb-green hover:bg-emerald-600"
            >
              <i className="fas fa-edit mr-2"></i>
              Edit Product
            </Button>
          </>
        }
      >
      {selectedProduct && (
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Product Name</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.trade_name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Registration Number</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.registration_no}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Active Ingredients</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.active_ingredients}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Company</label>
              <p className="text-gray-900 font-medium">{selectedProduct.company}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
                  {getStatusBadge(selectedProduct.status)}
            </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Registration Expiry</label>
                  <p className="text-gray-900 font-medium">
                    {selectedProduct.registration_expiry_date ? 
                      new Date(selectedProduct.registration_expiry_date).toLocaleDateString() : 'N/A'}
                  </p>
          </div>
              </div>
            </div>

            {/* Technical Details */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Technical Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Common Name</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.common_name || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Chemical Name</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.chemical_name || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Product Classification</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.product_classification || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Formulation</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.formulation || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Concentration</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.concentration || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Main Pest</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.main_pest || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Manufacturing Details */}
            <div className="bg-green-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Manufacturing Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Manufacturer</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.manufacturer || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Country of Origin</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.country_of_origin || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Registrant</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.registrant || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Agent</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.agent || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Usage Information */}
            {selectedProduct.uses && (
              <div className="bg-yellow-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage Information</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Uses</label>
                  <p className="text-gray-900">{selectedProduct.uses}</p>
                </div>
              </div>
            )}

            {/* Registration Details */}
            <div className="bg-purple-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Registration Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Registrant</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.registrant || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Agent</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.agent || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Situation of Use</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.situation_of_use || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Application Method</label>
                  <p className="text-gray-900 font-medium">{selectedProduct.application_method || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Safety Information */}
            {selectedProduct.precautions && (
              <div className="bg-red-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Safety Information</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Precautions</label>
                  <p className="text-gray-900">{selectedProduct.precautions}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Import Products Modal */}
      <Modal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        title="Import Products"
        size="xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowImportModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => setShowExampleModal(true)}
              variant="outline"
              className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
            >
              <i className="fas fa-eye mr-2"></i>
              View Example
            </Button>
            {importPreview.length > 0 && importErrors.length === 0 && (
              <Button
                onClick={() => handleImportProducts()}
                className="bg-green-600 hover:bg-green-700"
                loading={isImporting}
                disabled={isImporting}
              >
                <i className="fas fa-upload mr-2"></i>
                {isImporting ? 'Importing...' : `Import ${importPreview.length} Products`}
              </Button>
            )}
          </>
        }
      >
        <div className="space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Import Instructions</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p><strong>Supported formats:</strong> CSV and Excel (.xlsx, .xls) files</p>
              <p><strong>Required columns:</strong> Registration Number, Product Name, Active Ingredients, Company, Status</p>
              <p><strong>Optional columns:</strong> Registration Date, Registration Expiry Date, Common Name, Chemical Name, Product Classification, Formulation, Concentration, Main Pest, Manufacturer, Country of Origin, Registrant, Agent, Situation of Use, Uses, Application Method, Precautions, Registration Type</p>
              <p><strong>Date format:</strong> YYYY-MM-DD (e.g., 2024-01-15)</p>
              <p><strong>Status values:</strong> Active, Pending, Inactive, Expired</p>
              <p><strong>Important:</strong> All products will be validated before import. If any product has errors, none will be imported.</p>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select File to Import
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <i className="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Click to select file or drag and drop
                </p>
                <p className="text-sm text-gray-500">
                  CSV, Excel (.xlsx, .xls) files supported
                </p>
              </label>
            </div>
            {importFile && (
              <div className="mt-3 p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-700">
                  <i className="fas fa-check-circle mr-2"></i>
                  File loaded: {importFile.name} ({importPreview.length} rows)
                </p>
              </div>
            )}
          </div>

          {/* Validation Errors */}
          {importErrors.length > 0 && (
            <div className="bg-red-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-red-900 mb-3">Validation Errors</h3>
              <p className="text-sm text-red-700 mb-3">
                Please fix the following errors before importing:
              </p>
              <ul className="space-y-1 text-sm text-red-700">
                {importErrors.map((error, index) => (
                  <li key={index} className="flex items-start">
                    <i className="fas fa-exclamation-circle mr-2 mt-0.5"></i>
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Preview */}
          {importPreview.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Preview (First 5 rows)</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      {Object.keys(importPreview[0] || {}).map((header) => (
                        <th key={header} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {importPreview.slice(0, 5).map((row, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        {Object.values(row).map((value, cellIndex) => (
                          <td key={cellIndex} className="px-4 py-2 text-sm text-gray-900 border-b">
                            {String(value || '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Total rows to import: {importPreview.length}
              </p>
            </div>
          )}
        </div>
      </Modal>

      {/* Example Modal */}
      <Modal
        isOpen={showExampleModal}
        onClose={() => setShowExampleModal(false)}
        title="Import Example"
        size="xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowExampleModal(false)}
            >
              Close
            </Button>
            <Button
              onClick={() => downloadExampleFile()}
              variant="outline"
              className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
            >
              <i className="fas fa-download mr-2"></i>
              Download Example
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Example Data Structure</h3>
            <p className="text-sm text-gray-700 mb-4">
              Your file should have the following columns. Required fields are marked with an asterisk (*).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                    Column Name
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                    Required
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                    Example Value
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Registration Number *</td>
                  <td className="px-4 py-2 text-sm text-red-600 border-b">Yes</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">REG-001-2024</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Must be unique</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Product Name *</td>
                  <td className="px-4 py-2 text-sm text-red-600 border-b">Yes</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Sample Insecticide A</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Product trade name</td>
                </tr>
                <tr className="bg-white">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Active Ingredients *</td>
                  <td className="px-4 py-2 text-sm text-red-600 border-b">Yes</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Deltamethrin</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Chemical name</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Company *</td>
                  <td className="px-4 py-2 text-sm text-red-600 border-b">Yes</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Sample Company Ltd</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Manufacturing company</td>
                </tr>
                <tr className="bg-white">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Status *</td>
                  <td className="px-4 py-2 text-sm text-red-600 border-b">Yes</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Active</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Active, Pending, Inactive, Expired</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Registration Date</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">No</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">2024-01-15</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">YYYY-MM-DD format</td>
                </tr>
                <tr className="bg-white">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Registrant</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">No</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Sample Registrant</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Person/company registering</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Agent</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">No</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Sample Agent</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Local agent</td>
                </tr>
                <tr className="bg-white">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Situation of Use</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">No</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Agricultural</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Use situation</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Application Method</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">No</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Foliar spray</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">How to apply</td>
                </tr>
                <tr className="bg-white">
                  <td className="px-4 py-2 text-sm font-medium text-gray-900 border-b">Precautions</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">No</td>
                  <td className="px-4 py-2 text-sm text-gray-900 border-b">Wear protective clothing</td>
                  <td className="px-4 py-2 text-sm text-gray-600 border-b">Safety instructions</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Modal>
    </div>
  );
} 