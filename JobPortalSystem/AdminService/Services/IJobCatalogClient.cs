namespace AdminService.Services;

public interface IJobCatalogClient
{
    /// <summary>
    /// Notifies JobCatalogService to update a job's moderation status and sync Elasticsearch.
    /// </summary>
    Task NotifyStatusChangeAsync(Guid jobId, string status);
}
