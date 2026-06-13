import { Stack, Pagination } from '@mui/material';
import './PaginationControl.css';

const PaginationControl = ({ page, totalPages, onChange }) => {
  return (
    <div className="pagination" >
      <Stack spacing={2}>
        <Pagination
          count={totalPages}
          page={page}
          onChange={onChange}
          showFirstButton
          showLastButton
          color="primary"
          sx={{
            '& .MuiPaginationItem-root': {
              color: 'white',
              borderColor: 'var(--color-indigo-400)',
            },
            '& .MuiPaginationItem-root.Mui-selected': {
              backgroundColor: 'var(--color-indigo-400)',
              color: 'white',
            },
            '& .MuiPaginationItem-icon': {
              color: 'white',
            },
          }}
        />
      </Stack>
    </div>
  );
};

export default PaginationControl;
