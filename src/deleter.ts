import { api } from './api';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const safeDelete = async (deleteFn: () => Promise<any>, resourceName: string) => {
    while (true) {
        try {
            await deleteFn();
            console.log(`Deleted ${resourceName}`);
            return;
        } catch (e: any) {
            if (e.response && e.response.status === 429) {
                console.warn(`Rate limit exceeded while deleting ${resourceName}. Waiting 1 minute...`);
                await sleep(1 * 60 * 1000); // 1 minute
                console.log('Resuming...');
            } else {
                console.error(`Failed to delete ${resourceName}: ${e.message}`);
                if (e.response && e.response.data) {
                    console.error('Error details:', JSON.stringify(e.response.data, null, 2));
                }
                return; // Skip this item on other errors
            }
        }
    }
};

export const getUserContent = async (username: string) => {
    console.log(`Fetching all content for user: ${username}`);
    
    const content = {
        entries: [] as any[],
        links: [] as any[],
        entryComments: [] as any[],
        linkComments: [] as any[],
        relatedLinks: [] as any[],
        conversations: [] as any[],
    };

    // 1. Entries
    try {
        let page = 1;
        while(true) {
            const res = await api.get(`/profile/users/${username}/entries/added`, { params: { page } });
            const data = res.data.data;
            if (!data || (Array.isArray(data) && data.length === 0)) break;
            if (Array.isArray(data)) {
                content.entries.push(...data);
            }
            page++;
            console.log(`Fetched ${content.entries.length} entries...`);
        }
    } catch (e) {
        console.error('Error fetching entries', e);
    }

    // 2. Links
    try {
        let page = 1;
        while(true) {
            const res = await api.get(`/profile/users/${username}/links/added`, { params: { page } });
            const data = res.data.data;
            if (!data || (Array.isArray(data) && data.length === 0)) break;
            if (Array.isArray(data)) {
                content.links.push(...data);
            }
            page++;
            console.log(`Fetched ${content.links.length} links...`);
        }
    } catch (e) {
        console.error('Error fetching links', e);
    }
    
    // 3. Entry Comments
    try {
        let page = 1;
        while(true) {
            const res = await api.get(`/profile/users/${username}/entries/commented`, { params: { page } });
            const data = res.data.data;
            if (!data || (Array.isArray(data) && data.length === 0)) break;
            if (Array.isArray(data)) {
                content.entryComments.push(...data);
            } else {
                break;
            }
            page++;
            console.log(`Fetched ${content.entryComments.length} entry comments...`);
        }
    } catch (e) {
        console.error('Error fetching entry comments', e);
    }

    // 4. Link Comments
    try {
        let page = 1;
        while(true) {
            const res = await api.get(`/profile/users/${username}/links/commented`, { params: { page } });
            const data = res.data.data;
            if (!data || (Array.isArray(data) && data.length === 0)) break;
            if (Array.isArray(data)) {
                content.linkComments.push(...data);
            }
            page++;
            console.log(`Fetched ${content.linkComments.length} link comments...`);
        }
    } catch (e) {
        console.error('Error fetching link comments', e);
    }

    // 5. Related Links
    try {
        let page = 1;
        while(true) {
            const res = await api.get(`/profile/users/${username}/links/related`, { params: { page } });
            const data = res.data.data;
            if (!data || (Array.isArray(data) && data.length === 0)) break;
            if (Array.isArray(data)) {
                content.relatedLinks.push(...data);
            }
            page++;
            console.log(`Fetched ${content.relatedLinks.length} related links...`);
        }
    } catch (e) {
        console.error('Error fetching related links', e);
    }

    // 6. Conversations
    try {
        const res = await api.get('/pm/conversations');
        if (res.data.data && Array.isArray(res.data.data)) {
            content.conversations = res.data.data;
            console.log(`Fetched ${content.conversations.length} conversations...`);
        }
    } catch (e) {
        console.error('Error fetching conversations', e);
    }

    return content;
};

export const deleteContent = async (content: any) => {
    console.log('Starting deletion process for all content...');

    // Delete Entries
    for (const entry of content.entries) {
        await safeDelete(() => api.delete(`/entries/${entry.id}`), `entry ${entry.id}`);
    }

    // Delete Links
    for (const link of content.links) {
        await safeDelete(() => api.delete(`/links/${link.id}`), `link ${link.id}`);
    }
    
    // Delete Entry Comments
    for (const comment of content.entryComments) {
        const entryId = comment.entry?.id || comment.resource_id; 
        if (entryId) {
             await safeDelete(() => api.delete(`/entries/${entryId}/comments/${comment.id}`), `entry comment ${comment.id} (entry ${entryId})`);
        } else {
            console.warn(`Could not determine parent entry ID for comment ${comment.id}`);
        }
    }

    // Delete Link Comments
    for (const comment of content.linkComments) {
        const linkId = comment.link?.id || comment.resource_id;
        if (linkId) {
            await safeDelete(() => api.delete(`/links/${linkId}/comments/${comment.id}`), `link comment ${comment.id} (link ${linkId})`);
        } else {
             console.warn(`Could not determine parent link ID for comment ${comment.id}`);
        }
    }

    // Delete Related Links
    for (const related of content.relatedLinks) {
        const linkId = related.link?.id || related.parent?.id;
        if (linkId) {
            await safeDelete(() => api.delete(`/links/${linkId}/related/${related.id}`), `related link ${related.id} (link ${linkId})`);
        } else {
            console.warn(`Could not determine parent link ID for related link ${related.id}`);
        }
    }

    // Delete Conversations
    for (const conv of content.conversations) {
        const username = conv.user?.username;
        if (username) {
            await safeDelete(() => api.delete(`/pm/conversations/${username}`), `conversation with ${username}`);
        }
    }
};
