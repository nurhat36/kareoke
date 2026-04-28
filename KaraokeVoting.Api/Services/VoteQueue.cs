using System.Threading.Channels;
using KaraokeVoting.Api.Models;

namespace KaraokeVoting.Api.Services
{
    public class VoteQueue
    {
        // Oyları RAM'de tutacağımız güvenli kanal (Maksimum 10.000 oyu aynı anda tutabilir)
        private readonly Channel<Vote> _queue;

        public VoteQueue()
        {
            var options = new BoundedChannelOptions(10000)
            {
                FullMode = BoundedChannelFullMode.Wait
            };
            _queue = Channel.CreateBounded<Vote>(options);
        }

        // Controller'dan oyları kuyruğa eklemek için
        public async ValueTask QueueVoteAsync(Vote vote)
        {
            await _queue.Writer.WriteAsync(vote);
        }

        // İşçi (Worker) sınıfının kuyruktaki oyları tek tek okuması için
        public IAsyncEnumerable<Vote> ReadAllAsync(CancellationToken cancellationToken)
        {
            return _queue.Reader.ReadAllAsync(cancellationToken);
        }
    }
}