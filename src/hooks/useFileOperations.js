import { useState } from 'react';
import { api } from '../utils/api';
import { MAX_FILE_SIZE } from '../utils/constants';

export const useFileOperations = () => {
    const [isProcessing, setIsProcessing] = useState(false);

    const uploadFiles = async (files, parentId = null) => {
        const validFiles = [];
        const errors = [];

        // Validate files
        for (const file of files) {
            // Check file size only if there's a limit (not Infinity)
            if (MAX_FILE_SIZE !== Infinity && file.size > MAX_FILE_SIZE) {
                errors.push(`${file.name} is too large (max ${MAX_FILE_SIZE / (1024 * 1024)}MB)`);
            } else {
                validFiles.push({ file, parentId });
            }
        }

        if (errors.length > 0) {
            throw new Error(errors.join('\n'));
        }

        setIsProcessing(true);

        try {
            const results = [];
            for (const { file, parentId } of validFiles) {
                const result = await api.createItem({
                    title: file.name,
                    description: '',
                    file,
                    parentId,
                    type: 'file'
                });
                results.push(result);
            }
            return results;
        } finally {
            setIsProcessing(false);
        }
    };

    const createFolder = async (name, parentId = null) => {
        setIsProcessing(true);
        try {
            return await api.createItem({
                title: name,
                description: '',
                parentId,
                type: 'folder'
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const updateItem = async (id, data) => {
        setIsProcessing(true);
        try {
            return await api.updateItem(id, data);
        } finally {
            setIsProcessing(false);
        }
    };

    const deleteItem = async (id, permanent = false) => {
        setIsProcessing(true);
        try {
            return await api.deleteItem(id, { permanent });
        } finally {
            setIsProcessing(false);
        }
    };

    const toggleStar = async (id) => {
        setIsProcessing(true);
        try {
            return await api.toggleStar(id);
        } finally {
            setIsProcessing(false);
        }
    };

    const moveItem = async (id, parentId) => {
        setIsProcessing(true);
        try {
            return await api.moveItem(id, parentId);
        } finally {
            setIsProcessing(false);
        }
    };

    const bulkDelete = async (ids) => {
        setIsProcessing(true);
        try {
            return await api.bulkDelete(ids);
        } finally {
            setIsProcessing(false);
        }
    };

    const bulkRestore = async (ids) => {
        setIsProcessing(true);
        try {
            return await api.bulkRestore(ids);
        } finally {
            setIsProcessing(false);
        }
    };

    return {
        isProcessing,
        uploadFiles,
        createFolder,
        updateItem,
        deleteItem,
        toggleStar,
        moveItem,
        bulkDelete,
        bulkRestore
    };
};

export default useFileOperations;